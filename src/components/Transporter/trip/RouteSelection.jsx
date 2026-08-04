// components/RouteSelection.jsx
import { useState, useEffect } from 'react';
import { MapPin, Route, Clock, DollarSign, Check, X, AlertCircle, Truck, ExternalLink } from 'lucide-react';

const RouteSelection = ({
  formData,
  setFormData,
  isLoaded,
  onRouteCalculated,
  sourceRef,
  destinationRef,
  LocationAutocomplete,
  addWaypoint,
  removeWaypoint,
  newWaypoint,
  setNewWaypoint,
  handleChange,
  errors
}) => {
  const [routes, setRoutes] = useState([]);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showAllRoutes, setShowAllRoutes] = useState(false);
  const [calculationError, setCalculationError] = useState(null);
  const [showMapPopup, setShowMapPopup] = useState(false);
  const [mapRoute, setMapRoute] = useState(null);

  // Truck toll rates based on axle count (₹ per km)
  const getTruckTollRate = (axleCount, roadType) => {
    // Actual truck toll rates in India (approximate)
    const rates = {
      'national_highway': {
        2: 2.5,    // 2 axle
        3: 3.75,   // 3 axle
        4: 4.5,    // 4 axle
        5: 5.25,   // 5 axle
        6: 6.0,    // 6 axle
        7: 6.75,   // 7 axle
        8: 7.5     // 8+ axle
      },
      'expressway': {
        2: 4.0,
        3: 6.0,
        4: 7.2,
        5: 8.4,
        6: 9.6,
        7: 10.8,
        8: 12.0
      },
      'state_highway': {
        2: 1.5,
        3: 2.25,
        4: 2.7,
        5: 3.15,
        6: 3.6,
        7: 4.05,
        8: 4.5
      }
    };

    const rateMap = rates[roadType] || rates.national_highway;
    // Find closest axle count
    const axleKeys = Object.keys(rateMap).map(Number).sort((a, b) => a - b);
    let selectedAxle = axleKeys[0];
    for (let key of axleKeys) {
      if (axleCount <= key) {
        selectedAxle = key;
        break;
      }
      selectedAxle = key;
    }
    return rateMap[selectedAxle] || 2.5;
  };

  // Get truck axle count from vehicle data
  const getTruckAxleCount = () => {
    const vehicleId = formData.vehicleId;
    // In production, fetch from actual vehicle data
    // For now, use a mapping based on vehicle type
    const vehicleTypeMap = {
      'small': 2,
      'medium': 3,
      'large': 5,
      'heavy': 7,
      'container': 3,
      'flatbed': 3,
      'tanker': 3,
      'dump': 4,
      'trailer': 5
    };
    
    // Get vehicle type from form data or default to medium
    const vehicleType = formData.vehicleType || 'medium';
    return vehicleTypeMap[vehicleType.toLowerCase()] || 3;
  };

  // Calculate accurate toll charges for trucks
  const calculateTruckTollCharges = (legs, totalDistanceMeters) => {
    const totalDistanceKm = totalDistanceMeters / 1000;
    let totalTollCost = 0;
    const tollDetails = [];
    const axleCount = getTruckAxleCount();
    
    // Break down by road type
    let highwayKm = 0;
    let expresswayKm = 0;
    let stateHighwayKm = 0;

    legs.forEach(leg => {
      leg.steps?.forEach(step => {
        const instruction = step.instructions?.toLowerCase() || '';
        const distance = (step.distance?.value || 0) / 1000;
        
        // Identify road type based on instructions
        if (instruction.includes('expressway') || instruction.includes('nh-') || 
            instruction.includes('national highway') || instruction.includes('nh ')) {
          expresswayKm += distance;
        } else if (instruction.includes('highway') || instruction.includes('nh') || 
                   instruction.includes('national highway')) {
          highwayKm += distance;
        } else {
          stateHighwayKm += distance;
        }
      });
    });

    // Calculate toll for each road type
    const highwayRate = getTruckTollRate(axleCount, 'national_highway');
    const expresswayRate = getTruckTollRate(axleCount, 'expressway');
    const stateHighwayRate = getTruckTollRate(axleCount, 'state_highway');

    const highwayToll = highwayKm * highwayRate;
    const expresswayToll = expresswayKm * expresswayRate;
    const stateHighwayToll = stateHighwayKm * stateHighwayRate;

    totalTollCost = highwayToll + expresswayToll + stateHighwayToll;

    // Add toll details
    if (expresswayKm > 0) {
      tollDetails.push({
        name: 'Expressway',
        km: Math.round(expresswayKm),
        rate: expresswayRate,
        amount: Math.round(expresswayToll)
      });
    }
    if (highwayKm > 0) {
      tollDetails.push({
        name: 'National Highway',
        km: Math.round(highwayKm),
        rate: highwayRate,
        amount: Math.round(highwayToll)
      });
    }
    if (stateHighwayKm > 0) {
      tollDetails.push({
        name: 'State Highway',
        km: Math.round(stateHighwayKm),
        rate: stateHighwayRate,
        amount: Math.round(stateHighwayToll)
      });
    }

    // If no specific road types identified, use average rate
    if (tollDetails.length === 0) {
      const avgRate = getTruckTollRate(axleCount, 'national_highway');
      const estimatedToll = totalDistanceKm * avgRate;
      totalTollCost = estimatedToll;
      tollDetails.push({
        name: 'Estimated Toll',
        km: Math.round(totalDistanceKm),
        rate: avgRate,
        amount: Math.round(estimatedToll)
      });
    }

    return {
      total: Math.round(totalTollCost),
      details: tollDetails,
      axleCount: axleCount,
      distanceBreakdown: {
        highway: Math.round(highwayKm),
        expressway: Math.round(expresswayKm),
        stateHighway: Math.round(stateHighwayKm)
      }
    };
  };

  // Calculate multiple routes
  const calculateMultipleRoutes = async () => {
    if (!isLoaded || !formData.source || !formData.destination) {
      setCalculationError('Please enter both source and destination');
      return;
    }

    setIsCalculating(true);
    setCalculationError(null);
    setRoutes([]);

    const directionsService = new window.google.maps.DirectionsService();

    try {
      const result = await directionsService.route({
        origin: formData.source,
        destination: formData.destination,
        travelMode: window.google.maps.TravelMode.DRIVING,
        provideRouteAlternatives: true,
        waypoints: formData.waypoints.map((w) => ({
          location: w.location,
          stopover: true,
        })),
        avoidTolls: false,
        drivingOptions: {
          departureTime: new Date(),
          trafficModel: 'pessimistic',
        },
      });

      if (!result.routes || result.routes.length === 0) {
        setCalculationError('No truck routes found between these locations');
        setIsCalculating(false);
        return;
      }

      const routeOptions = result.routes.map((route, index) => {
        let totalDistanceMeters = 0;
        let totalDurationSeconds = 0;
        let truckRestrictions = [];

        route.legs.forEach((leg) => {
          totalDistanceMeters += leg.distance?.value || 0;
          totalDurationSeconds += leg.duration?.value || 0;
          
          leg.steps?.forEach(step => {
            const instruction = step.instructions?.toLowerCase() || '';
            if (instruction.includes('restricted') || 
                instruction.includes('no trucks') ||
                instruction.includes('weight limit')) {
              truckRestrictions.push(step.instructions);
            }
          });
        });

        const totalDistanceKm = Math.round(totalDistanceMeters / 1000);
        const hours = Math.floor(totalDurationSeconds / 3600);
        const minutes = Math.round((totalDurationSeconds % 3600) / 60);
        const formattedDuration = hours > 0 
          ? `${hours}h ${minutes}m` 
          : `${minutes}m`;

        // Calculate truck toll charges
        const tollInfo = calculateTruckTollCharges(route.legs, totalDistanceMeters);

        // Extract route description
        const routeDescription = extractRouteDescription(route);

        return {
          id: index,
          distance: totalDistanceKm,
          duration: formattedDuration,
          durationSeconds: totalDurationSeconds,
          tollCost: tollInfo.total,
          tollDetails: tollInfo.details,
          axleCount: tollInfo.axleCount,
          distanceBreakdown: tollInfo.distanceBreakdown,
          description: routeDescription,
          polyline: route.overview_polyline,
          legs: route.legs,
          summary: route.summary,
          warnings: route.warnings || [],
          bounds: route.bounds,
          restrictions: truckRestrictions,
          fuelCost: estimateTruckFuelCost(totalDistanceKm),
          // Extract major highways for route display
          highways: extractHighways(route)
        };
      });

      // Sort routes by distance (toll + time as tiebreaker)
      routeOptions.sort((a, b) => {
        if (a.distance !== b.distance) return a.distance - b.distance;
        return a.tollCost - b.tollCost;
      });
      
      setRoutes(routeOptions);
      setSelectedRoute(routeOptions[0]);
      
      updateFormDataWithRoute(routeOptions[0]);

      if (onRouteCalculated) {
        onRouteCalculated(routeOptions);
      }

    } catch (err) {
      console.error("Route calculation failed:", err);
      if (err.message?.includes('ZERO_RESULTS')) {
        setCalculationError('No truck-accessible route found. Please check source and destination.');
      } else {
        setCalculationError('Failed to calculate truck routes. Please try again.');
      }
    } finally {
      setIsCalculating(false);
    }
  };

  // Extract highways from route
  const extractHighways = (route) => {
    const highways = [];
    route.legs?.forEach(leg => {
      leg.steps?.forEach(step => {
        const instruction = step.instructions?.toLowerCase() || '';
        const match = instruction.match(/(nh-\d+|national highway \d+|expressway)/i);
        if (match && !highways.includes(match[0].toUpperCase())) {
          highways.push(match[0].toUpperCase());
        }
      });
    });
    return highways.slice(0, 3);
  };

  // Estimate fuel cost for truck
  const estimateTruckFuelCost = (distanceKm) => {
    const fuelEfficiency = 4.5; // km per liter
    const dieselPrice = 90; // ₹ per liter
    const fuelLiters = distanceKm / fuelEfficiency;
    return Math.round(fuelLiters * dieselPrice);
  };

  // Extract route description
  const extractRouteDescription = (route) => {
    const highways = extractHighways(route);
    if (highways.length > 0) {
      return `Via ${highways.join(' → ')}`;
    }
    return route.summary || 'Truck Route';
  };

  // Update form data with selected route
  const updateFormDataWithRoute = (route) => {
    const hours = Math.floor(route.durationSeconds / 3600);
    const minutes = Math.round((route.durationSeconds % 3600) / 60);
    const formattedDuration = hours > 0 
      ? `${hours} hours ${minutes} mins` 
      : `${minutes} mins`;

    setFormData(prev => ({
      ...prev,
      distance: route.distance,
      estimatedDuration: formattedDuration,
      selectedRouteId: route.id,
      routeDescription: route.description,
      tollCharges: route.tollCost,
      routeOptions: routes,
      estimatedFuelCost: route.fuelCost,
      axleCount: route.axleCount,
    }));
  };

  // Select a route
  const handleRouteSelect = (route) => {
    setSelectedRoute(route);
    updateFormDataWithRoute(route);
  };

  // Open route in Google Maps popup
  const openRouteInMaps = (route) => {
    setMapRoute(route);
    setShowMapPopup(true);
  };

  // Close map popup
  const closeMapPopup = () => {
    setShowMapPopup(false);
    setMapRoute(null);
  };

  // Auto-calculate when source/destination change
  useEffect(() => {
    const timer = setTimeout(() => {
      if (formData.source && formData.destination) {
        calculateMultipleRoutes();
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [formData.source, formData.destination, formData.waypoints, formData.vehicleId]);

  // Map Popup Component
  const MapPopup = ({ route, onClose }) => {
    if (!route) return null;

    const mapUrl = `https://www.google.com/maps/embed/v1/directions?key=AIzaSyDpZlwlIVN_z5uJwMey404fA19Qn3c8fyI&origin=${encodeURIComponent(formData.source)}&destination=${encodeURIComponent(formData.destination)}&mode=driving`;

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
          {/* Popup Header */}
          <div className="bg-gradient-to-r from-blue-600 to-cyan-600 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 backdrop-blur-sm rounded-xl">
                  <MapPin className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Route Map</h3>
                  <p className="text-xs text-white/80">{route.description}</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="h-5 w-5 text-white" />
              </button>
            </div>
          </div>

          {/* Map Content */}
          <div className="p-4">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden" style={{ height: '400px' }}>
              <iframe
                title="Route Map"
                src={mapUrl}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            {/* Route Details */}
            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-xs text-gray-500 dark:text-gray-400">Distance</div>
                <div className="font-semibold text-gray-900 dark:text-white">{route.distance} km</div>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-xs text-gray-500 dark:text-gray-400">Duration</div>
                <div className="font-semibold text-gray-900 dark:text-white">{route.duration}</div>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-xs text-gray-500 dark:text-gray-400">Toll Charges</div>
                <div className="font-semibold text-amber-600 dark:text-amber-400">₹{route.tollCost}</div>
              </div>
              <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-xs text-gray-500 dark:text-gray-400">Fuel Cost</div>
                <div className="font-semibold text-gray-900 dark:text-white">₹{route.fuelCost}</div>
              </div>
            </div>

            {/* Toll Breakdown */}
            {route.tollDetails && route.tollDetails.length > 0 && (
              <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">Toll Breakdown</div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {route.tollDetails.map((toll, idx) => (
                    <div key={idx} className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">{toll.name}</span>
                      <span className="font-medium text-gray-900 dark:text-white">₹{toll.amount}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Open in Google Maps */}
            <div className="mt-3 flex justify-end">
              <button
                onClick={() => {
                  const url = `https://www.google.com/maps/dir/${encodeURIComponent(formData.source)}/${encodeURIComponent(formData.destination)}`;
                  window.open(url, '_blank');
                }}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
              >
                <ExternalLink className="h-4 w-4" />
                Open in Google Maps
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Route card component - Compact version for grid
  const RouteCard = ({ route, isSelected }) => {
    const isRecommended = route.id === routes[0]?.id && routes.length > 1;

    return (
      <div 
        className={`p-3 rounded-lg border-2 transition-all cursor-pointer ${
          isSelected 
            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 shadow-md' 
            : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 hover:bg-gray-50 dark:hover:bg-gray-800/50'
        }`}
        onClick={() => handleRouteSelect(route)}
      >
        <div className="space-y-2">
          {/* Header */}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-1.5 min-w-0">
              <Truck className={`h-4 w-4 flex-shrink-0 ${isSelected ? 'text-blue-500' : 'text-gray-400'}`} />
              <span className="font-semibold text-gray-900 dark:text-white text-sm truncate">
                {route.description}
              </span>
            </div>
            {isRecommended && (
              <span className="text-[10px] bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 px-1.5 py-0.5 rounded-full flex-shrink-0">
                ★ Best
              </span>
            )}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-1.5">
            <div className="flex items-center gap-1 text-xs">
              <MapPin className="h-3 w-3 text-gray-400" />
              <span className="font-medium text-gray-900 dark:text-white">{route.distance} km</span>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <Clock className="h-3 w-3 text-gray-400" />
              <span className="font-medium text-gray-900 dark:text-white">{route.duration}</span>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <DollarSign className="h-3 w-3 text-gray-400" />
              <span className="font-medium text-amber-600 dark:text-amber-400">₹{route.tollCost}</span>
            </div>
            <div className="flex items-center gap-1 text-xs">
              <span className="text-gray-400">⛽</span>
              <span className="font-medium text-gray-900 dark:text-white">₹{route.fuelCost}</span>
            </div>
          </div>

          {/* Axle info */}
          <div className="flex items-center gap-1.5 text-[10px] text-gray-500 dark:text-gray-400">
            <span className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded">
              {route.axleCount} Axles
            </span>
            {route.highways && route.highways.length > 0 && (
              <span className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded truncate">
                {route.highways.join(', ')}
              </span>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5 pt-1 border-t border-gray-100 dark:border-gray-700">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                openRouteInMaps(route);
              }}
              className="flex-1 px-2 py-1 text-[10px] bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded transition-colors flex items-center justify-center gap-1"
            >
              <ExternalLink className="h-3 w-3" />
              View Map
            </button>
            {!isSelected && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRouteSelect(route);
                }}
                className="flex-1 px-2 py-1 text-[10px] bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-800/50 rounded transition-colors"
              >
                Select
              </button>
            )}
            {isSelected && (
              <span className="flex-1 px-2 py-1 text-[10px] text-green-600 dark:text-green-400 flex items-center justify-center gap-1">
                <Check className="h-3 w-3" />
                Selected
              </span>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Route calculation button */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={calculateMultipleRoutes}
          disabled={isCalculating || !formData.source || !formData.destination}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isCalculating ? (
            <>
              <span className="animate-spin">⏳</span>
              Finding Truck Routes...
            </>
          ) : (
            <>
              <Truck className="h-4 w-4" />
              Find Truck Routes
            </>
          )}
        </button>
        
        {routes.length > 0 && (
          <span className="text-xs text-gray-500 dark:text-gray-400">
            {routes.length} truck route{routes.length > 1 ? 's' : ''} available
          </span>
        )}
      </div>

      {/* Error message */}
      {calculationError && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-red-700 dark:text-red-300 text-sm flex items-start gap-2">
          <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
          <span>{calculationError}</span>
          <button 
            onClick={() => setCalculationError(null)}
            className="ml-auto flex-shrink-0 hover:text-red-800 dark:hover:text-red-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Routes display - Grid layout with 3 cards per row */}
      {routes.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
              <Truck className="h-4 w-4" />
              Available Truck Routes
              <span className="text-xs font-normal text-gray-500 dark:text-gray-400 ml-2">
                (Click to select)
              </span>
            </h4>
            {routes.length > 3 && (
              <button
                type="button"
                onClick={() => setShowAllRoutes(!showAllRoutes)}
                className="text-xs text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300"
              >
                {showAllRoutes ? 'Show Less' : `Show All (${routes.length})`}
              </button>
            )}
          </div>
          
          {/* Grid: 3 cards per row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(showAllRoutes ? routes : routes.slice(0, 3)).map((route) => (
              <RouteCard 
                key={route.id} 
                route={route} 
                isSelected={selectedRoute?.id === route.id}
              />
            ))}
          </div>

          {/* Selected route summary - Compact */}
          {selectedRoute && (
            <div className="mt-2 p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <Check className="h-3.5 w-3.5 text-green-600 dark:text-green-400" />
                  <span className="font-medium text-gray-900 dark:text-white">
                    Selected:
                  </span>
                  <span className="text-gray-700 dark:text-gray-300 truncate max-w-[150px]">
                    {selectedRoute.description}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-gray-600 dark:text-gray-400">
                  <span>{selectedRoute.duration}</span>
                  <span className="text-amber-600 dark:text-amber-400 font-medium">₹{selectedRoute.tollCost} toll</span>
                  <span>{selectedRoute.distance} km</span>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Map Popup */}
      {showMapPopup && mapRoute && (
        <MapPopup route={mapRoute} onClose={closeMapPopup} />
      )}
    </div>
  );
};

export default RouteSelection;