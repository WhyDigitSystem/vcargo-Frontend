import {
  AlertCircle,
  Calendar,
  Car,
  CheckCircle,
  ChevronRight,
  Clock,
  Edit,
  IndianRupee,
  Loader2,
  MapPin,
  Navigation,
  Package,
  Play,
  Radio,
  Smartphone,
  StopCircle,
  User,
} from "lucide-react";
import { useState } from "react";
import apiClient from "../../../api/apiClient";
import { toast } from "../../../utils/toast";
import AddressDisplay from "../../QuortsView/AddressDisplay";

export const TripList = ({
  trips,
  onEdit,
  onDelete,
  onViewMap,
  onViewMapSim,
  selectedTrips,
  onSelectTrip,
  onRefresh,
}) => {
  const [expandedId, setExpandedId] = useState(null);
  const [loadingTripId, setLoadingTripId] = useState(null);
  const [loadingAction, setLoadingAction] = useState(null);
  const [showConsentModal, setShowConsentModal] = useState(false);
  const [selectedTripForConsent, setSelectedTripForConsent] = useState(null);
  const [consentData, setConsentData] = useState(null);
  const [checkingConsent, setCheckingConsent] = useState(false);

  const handleSelectAll = () => {
    if (selectedTrips.length === trips.length) {
      onSelectTrip([]);
    } else {
      onSelectTrip(trips.map((t) => t.id));
    }
  };

  const handleSelectTrip = (id) => {
    if (selectedTrips.includes(id)) {
      onSelectTrip(selectedTrips.filter((tId) => tId !== id));
    } else {
      onSelectTrip([...selectedTrips, id]);
    }
  };

  // Check consent before starting trip
  const checkAndStartTrip = async (tripId) => {
    setSelectedTripForConsent(tripId);
    setCheckingConsent(true);

    try {
      const consentResponse = await apiClient.get(`/api/trip/trip/Consent`, {
        params: { id: tripId },
      });

      if (consentResponse?.status) {
        const consentInfo = consentResponse.paramObjectsMap?.message;
        setConsentData(consentInfo);

        if (consentInfo.consent === "PENDING") {
          setShowConsentModal(true);
        } else if (consentInfo.consent === "ALLOWED") {
          await handleStartTrip(tripId);
        } else {
          toast.error(
            `Cannot start trip. Consent status: ${consentInfo.consent}`
          );
        }
      } else {
        toast.error("Failed to check consent status");
      }
    } catch (err) {
      toast.error("Error checking consent");
      console.error("Consent check error:", err);
    } finally {
      setCheckingConsent(false);
    }
  };

  const handleProceedWithoutConsent = async () => {
    if (selectedTripForConsent) {
      await handleStartTrip(selectedTripForConsent);
      setShowConsentModal(false);
      setConsentData(null);
      setSelectedTripForConsent(null);
    }
  };

  const handleCancelStartTrip = () => {
    setShowConsentModal(false);
    setConsentData(null);
    setSelectedTripForConsent(null);
  };

  const handleStartTrip = async (tripId) => {
    const success = await updateTripStatus(tripId, "START");
    if (success) {
      setExpandedId(null);
    }
  };

  const updateTripStatus = async (tripId, status) => {
    try {
      setLoadingTripId(tripId);
      setLoadingAction(status === "START" ? "start" : "complete");

      const response = await apiClient.put(
        `/api/trip/trip/${tripId}/status`,
        null,
        {
          params: {
            status,
            forceProceed: true,
          },
        }
      );

      if (response?.status) {
        toast.success(
          response?.paramObjectsMap?.message ||
          (status === "START"
            ? "Trip started successfully"
            : "Trip completed successfully")
        );

        await onRefresh?.();
        setExpandedId(null);
        return true;
      } else {
        throw new Error("Status update failed");
      }
    } catch (err) {
      toast.error("Failed to update trip status");
      return false;
    } finally {
      setLoadingTripId(null);
      setLoadingAction(null);
    }
  };

  const handleCompleteTrip = async (tripId) => {
    const success = await updateTripStatus(tripId, "END");
    if (success) {
      setExpandedId(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "COMPLETED":
        return "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-800 dark:text-emerald-300";
      case "IN_PROGRESS":
        return "bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300";
      case "SCHEDULED":
        return "bg-cyan-100 dark:bg-cyan-900/30 text-cyan-800 dark:text-cyan-300";
      case "PENDING":
        return "bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300";
      case "CANCELLED":
        return "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300";
      default:
        return "bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-300";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "COMPLETED":
        return <CheckCircle className="h-2.5 w-2.5" />;
      case "IN_PROGRESS":
        return <Clock className="h-2.5 w-2.5" />;
      case "SCHEDULED":
        return <Calendar className="h-2.5 w-2.5" />;
      case "PENDING":
        return <AlertCircle className="h-2.5 w-2.5" />;
      default:
        return <AlertCircle className="h-2.5 w-2.5" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  const formatTime = (timeString) => {
    if (!timeString) return "";
    return timeString;
  };

  const getProgressPercentage = (trip) => {
    if (trip.status === "COMPLETED") return 100;
    if (trip.status === "IN_PROGRESS") return 50;
    if (trip.status === "SCHEDULED") return 10;
    return 0;
  };

  const calculateTimeRemaining = (trip) => {
    if (trip.status !== "in_progress") return null;

    const start = new Date(`${trip.startDate}T${trip.startTime}`);
    const now = new Date();
    const elapsed = now - start;
    const estimatedMs = parseFloat(trip.estimatedDuration) * 60 * 60 * 1000;
    const remainingMs = estimatedMs - elapsed;

    if (remainingMs <= 0) return "Overdue";

    const hours = Math.floor(remainingMs / (1000 * 60 * 60));
    const minutes = Math.floor((remainingMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${hours}h ${minutes}m`;
  };

  const canStartTrip = (trip) => trip.status === "SCHEDULED";
  const canCompleteTrip = (trip) => trip.status === "STARTED";

  // Consent Modal Component
  const ConsentModal = () => {
    if (!showConsentModal) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-3">
        <div className="bg-white dark:bg-gray-800 rounded-xl max-w-md w-full p-5">
          <div className="flex items-start gap-2.5 mb-3">
            <div className="p-1.5 bg-amber-100 dark:bg-amber-900/20 rounded-lg">
              <AlertCircle className="h-5 w-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                Driver Consent Required
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                Driver consent is pending for this trip
              </p>
            </div>
          </div>

          <div className="bg-gray-50 dark:bg-gray-900/30 rounded-lg p-3 mb-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Status
                </p>
                <p className="text-sm font-medium text-amber-600 dark:text-amber-400">
                  {consentData?.consent || "PENDING"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Driver Contact
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {consentData?.tel || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Operator
                </p>
                <p className="text-sm font-medium text-gray-900 dark:text-white">
                  {consentData?.operator || "N/A"}
                </p>
              </div>
            </div>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            Are you sure you want to start this trip without driver's consent?
            This may be against company policy.
          </p>

          <div className="flex justify-end gap-2">
            <button
              onClick={handleCancelStartTrip}
              className="px-3.5 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleProceedWithoutConsent}
              className="px-3.5 py-1.5 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Play className="h-3.5 w-3.5" />
              Proceed Without Consent
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
      <ConsentModal />

      {/* Table Header */}
      <div className="px-4 py-2.5 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={
                trips.length > 0 && selectedTrips.length === trips.length
              }
              onChange={handleSelectAll}
              className="h-3.5 w-3.5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
            />

            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl opacity-0">
                <Navigation className="h-4 w-4" />
              </div>

              <div className="min-w-0 flex-1">
                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  Trips ({trips.length})
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="w-20 text-right text-xs font-medium text-gray-700 dark:text-gray-300">
              Distance
            </div>
            <div className="w-24 text-right text-xs font-medium text-gray-700 dark:text-gray-300">
              Revenue
            </div>
            <div className="w-32 text-right text-xs font-medium text-gray-700 dark:text-gray-300">
              Actions
            </div>
          </div>
        </div>
      </div>

      {/* Table Body */}
      <div className="divide-y divide-gray-200 dark:divide-gray-700">
        {trips.length === 0 ? (
          <div className="px-4 py-8 text-center">
            <div className="mx-auto w-10 h-10 text-gray-400 dark:text-gray-500 mb-3">
              <Navigation className="w-full h-full" />
            </div>
            <h3 className="text-base font-medium text-gray-900 dark:text-white mb-1">
              No trips found
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Create your first trip or adjust your filters
            </p>
          </div>
        ) : (
          trips.map((trip) => {
            const timeRemaining = calculateTimeRemaining(trip);
            const progress = getProgressPercentage(trip);
            const isTripLoading = loadingTripId === trip.id;
            const isCheckingConsent =
              checkingConsent && selectedTripForConsent === trip.id;

            return (
              <div
                key={trip.id}
                className={`px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-900/30 transition-colors ${selectedTrips.includes(trip.id)
                    ? "bg-blue-50 dark:bg-blue-900/20"
                    : ""
                  }`}
              >
                <div className="flex items-center justify-between">
                  {/* Left Side */}
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedTrips.includes(trip.id)}
                      onChange={() => handleSelectTrip(trip.id)}
                      className="h-3.5 w-3.5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500"
                    />

                    {/* Trip Info */}
                    <div className="flex items-center gap-3">
                      <div
                        className={`p-2 rounded-lg ${trip.status === "COMPLETED"
                            ? "bg-emerald-100 dark:bg-emerald-900/20"
                            : trip.status === "IN_PROGRESS"
                              ? "bg-blue-100 dark:bg-blue-900/20"
                              : trip.status === "SCHEDULED"
                                ? "bg-cyan-100 dark:bg-cyan-900/20"
                                : "bg-amber-100 dark:bg-amber-900/20"
                          }`}
                      >
                        <Navigation
                          className={`h-4 w-4 ${trip.status === "COMPLETED"
                              ? "text-emerald-600 dark:text-emerald-400"
                              : trip.status === "IN_PROGRESS"
                                ? "text-blue-600 dark:text-blue-400"
                                : trip.status === "SCHEDULED"
                                  ? "text-cyan-600 dark:text-cyan-400"
                                  : "text-amber-600 dark:text-amber-400"
                            }`}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 mb-0.5">
                          <h4 className="font-medium text-sm text-gray-900 dark:text-white">
                            {trip.tripNumber}
                          </h4>
                          <span
                            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(trip.status)}`}
                          >
                            {getStatusIcon(trip.status)}
                            {trip.status}
                          </span>
                        </div>

                        {/* Route Info */}
                        <div className="space-y-1.5 mb-1.5 max-w-[280px]">
                          <AddressDisplay label="From" address={trip.source} className="text-xs" />
                          <AddressDisplay
                            label="To"
                            address={trip.destination}
                            className="text-xs"
                          />
                        </div>

                        {/* Trip Details */}
                        <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 max-w-[280px] flex-wrap">
                          <span className="flex items-center gap-0.5">
                            <User className="h-2.5 w-2.5" />
                            {trip.driverName}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-0.5">
                            <Car className="h-2.5 w-2.5" />
                            {trip.vehicleName}
                          </span>
                          <span>•</span>
                          <span className="flex items-center gap-0.5">
                            <Calendar className="h-2.5 w-2.5" />
                            {formatDate(trip.startDate)}{" "}
                            {formatTime(trip.startTime)}
                          </span>
                          {trip.goodsType && trip.goodsType !== "Empty" && (
                            <>
                              <span>•</span>
                              <span className="flex items-center gap-0.5">
                                <Package className="h-2.5 w-2.5" />
                                {trip.goodsType}
                              </span>
                            </>
                          )}
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-2">
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-xs text-gray-500 dark:text-gray-400">
                              Trip Progress
                            </span>
                            <span className="text-xs font-medium text-gray-900 dark:text-white">
                              {progress}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full ${trip.status === "COMPLETED"
                                  ? "bg-emerald-500"
                                  : trip.status === "IN_PROGRESS"
                                    ? "bg-blue-500"
                                    : "bg-cyan-500"
                                }`}
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Side */}
                  <div className="flex items-start gap-4 pt-0.5">
                    {/* Distance */}
                    <div className="hidden md:block">
                      <div className="text-right">
                        <div className="text-base font-bold text-gray-900 dark:text-white">
                          {trip.distance} km
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Distance
                        </div>
                      </div>
                    </div>

                    {/* Revenue */}
                    <div className="hidden lg:block">
                      <div className="text-right">
                        <div className="flex items-center gap-0.5 text-base font-bold text-gray-900 dark:text-white">
                          <IndianRupee className="h-3.5 w-3.5" />
                          {trip.revenue?.toLocaleString()}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          Revenue
                        </div>
                      </div>
                    </div>

                    {/* Time Remaining */}
                    {timeRemaining && (
                      <div className="hidden xl:block">
                        <div className="text-right">
                          <div
                            className={`text-xs font-medium ${timeRemaining === "Overdue"
                                ? "text-red-600 dark:text-red-400"
                                : "text-gray-900 dark:text-white"
                              }`}
                          >
                            {timeRemaining}
                          </div>
                          <div className="text-xs text-gray-500 dark:text-gray-400">
                            Remaining
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-0">
                      {/* Start Trip */}
                      <div className="w-[18px] flex justify-center">
                        {canStartTrip(trip) && (
                          <button
                            onClick={() => checkAndStartTrip(trip.id)}
                            disabled={isTripLoading || isCheckingConsent}
                            className="p-1.5 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Start trip"
                          >
                            {isCheckingConsent ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : isTripLoading && loadingAction === "start" ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Play className="h-3.5 w-3.5" />
                            )}
                          </button>
                        )}
                      </div>

                      {/* Complete Trip */}
                      {canCompleteTrip(trip) && (
                        <button
                          onClick={() => handleCompleteTrip(trip.id)}
                          disabled={isTripLoading}
                          className="p-1.5 text-gray-400 hover:text-emerald-600 dark:hover:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Complete trip"
                        >
                          {isTripLoading && loadingAction === "complete" ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <StopCircle className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}

                      <button
                        onClick={() => onViewMap(trip)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"
                        title="Fast Tag Tracking"
                      >
                        <Radio className="h-3.5 w-3.5" />
                      </button>

                      <button
                        onClick={() => onViewMapSim(trip)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"
                        title="SIM Based Tracking"
                      >
                        <Smartphone className="h-3.5 w-3.5" />
                      </button>

                      <button
                        onClick={() => onEdit(trip)}
                        className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg"
                        title="Edit trip"
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </button>

                      <button
                        onClick={() =>
                          setExpandedId(expandedId === trip.id ? null : trip.id)
                        }
                        className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                      >
                        <ChevronRight
                          className={`h-3.5 w-3.5 transition-transform ${expandedId === trip.id ? "rotate-90" : ""
                            }`}
                        />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Expanded Details */}
                {expandedId === trip.id && (
                  <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Customer Details */}
                      <div>
                        <h5 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Customer Details
                        </h5>
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-1.5">
                            <User className="h-3.5 w-3.5 text-gray-400" />
                            <span className="text-sm text-gray-900 dark:text-white">
                              {trip.customerName}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {trip.customerContact}
                          </div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            Trip Type: {trip.tripType?.replace("_", " ")}
                          </div>
                        </div>
                      </div>

                      {/* Trip Details */}
                      <div>
                        <h5 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Trip Details
                        </h5>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Start:
                            </span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {formatDate(trip.startDate)}{" "}
                              {formatTime(trip.startTime)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              End:
                            </span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {trip.endDate
                                ? `${formatDate(trip.endDate)} ${formatTime(
                                  trip.endTime,
                                )}`
                                : "Ongoing"}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Duration:
                            </span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              {trip.actualDuration || trip.estimatedDuration}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Financial Summary */}
                      <div>
                        <h5 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Financial Summary
                        </h5>
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Trip Cost:
                            </span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              ₹{trip.tripCost?.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Revenue:
                            </span>
                            <span className="text-sm font-medium text-gray-900 dark:text-white">
                              ₹{trip.revenue?.toLocaleString()}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Profit:
                            </span>
                            <span className="text-sm font-medium text-emerald-600 dark:text-emerald-400">
                              ₹{trip.profit?.toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Goods Details */}
                    {trip.goodsType && trip.goodsType !== "Empty" && (
                      <div className="mt-4">
                        <h5 className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Goods Information
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                          <div className="p-2.5 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              Type
                            </div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {trip.goodsType}
                            </div>
                          </div>
                          <div className="p-2.5 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              Weight
                            </div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              {trip.goodsWeight} tons
                            </div>
                          </div>
                          <div className="p-2.5 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                            <div className="text-xs text-gray-600 dark:text-gray-400">
                              Value
                            </div>
                            <div className="text-sm font-medium text-gray-900 dark:text-white">
                              ₹{trip.goodsValue?.toLocaleString()}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action Buttons */}
                    <div className="mt-4 flex items-center gap-2">
                      <button
                        onClick={() => onViewMap(trip)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        View on Map
                      </button>

                      {canStartTrip(trip) && (
                        <button
                          onClick={() => checkAndStartTrip(trip.id)}
                          disabled={isTripLoading || isCheckingConsent}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isCheckingConsent ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : isTripLoading && loadingAction === "start" ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Play className="h-3.5 w-3.5" />
                          )}
                          Start Trip
                        </button>
                      )}

                      {canCompleteTrip(trip) && (
                        <button
                          onClick={() => handleCompleteTrip(trip.id)}
                          disabled={isTripLoading}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {isTripLoading && loadingAction === "complete" ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <StopCircle className="h-3.5 w-3.5" />
                          )}
                          Complete Trip
                        </button>
                      )}

                      <button
                        onClick={() => onEdit(trip)}
                        className="flex items-center gap-1.5 px-3 py-1.5 bg-gray-600 text-white rounded-lg hover:bg-gray-700 text-sm"
                      >
                        <Edit className="h-3.5 w-3.5" />
                        Edit Details
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};