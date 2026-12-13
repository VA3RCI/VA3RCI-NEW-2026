import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { DEFAULT_STATION_PROFILE, StationProfile } from '../types/station';

interface EditStationModalProps {
  isOpen: boolean;
  station: StationProfile;
  onClose: () => void;
  onSave: (updated: StationProfile) => void;
}

export const EditStationModal: React.FC<EditStationModalProps> = ({
  isOpen,
  station,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<StationProfile>(station);

  useEffect(() => {
    if (isOpen) {
      setDraft(station);
    }
  }, [isOpen, station]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCall = draft.callSign.trim().toUpperCase() || DEFAULT_STATION_PROFILE.callSign;
    onSave({
      ...draft,
      callSign: cleanedCall,
      gridSquare: draft.gridSquare.trim().toUpperCase() || DEFAULT_STATION_PROFILE.gridSquare,
    });
    onClose();
  };

  const handleReset = () => {
    setDraft(DEFAULT_STATION_PROFILE);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-station-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
          <div>
            <h2
              id="edit-station-title"
              className="font-display text-xl font-bold text-slate-900"
            >
              Station Configuration
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Update your Canadian amateur radio call sign, QTH, grid square, and contact details. Saved locally in your browser.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-callsign" className="block text-xs font-medium text-slate-700">
                Call Sign
              </label>
              <input
                id="edit-callsign"
                type="text"
                value={draft.callSign}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, callSign: e.target.value.toUpperCase() }))
                }
                placeholder="VA3RCI"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 font-mono text-sm font-semibold uppercase text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                required
              />
            </div>

            <div>
              <label htmlFor="edit-operator" className="block text-xs font-medium text-slate-700">
                Operator Name
              </label>
              <input
                id="edit-operator"
                type="text"
                value={draft.operatorName}
                onChange={(e) => setDraft((prev) => ({ ...prev, operatorName: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label htmlFor="edit-qth" className="block text-xs font-medium text-slate-700">
                QTH / Location
              </label>
              <input
                id="edit-qth"
                type="text"
                value={draft.qth}
                onChange={(e) => setDraft((prev) => ({ ...prev, qth: e.target.value }))}
                placeholder="Ontario, Canada"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              />
            </div>

            <div>
              <label htmlFor="edit-grid" className="block text-xs font-medium text-slate-700">
                Grid Square
              </label>
              <input
                id="edit-grid"
                type="text"
                value={draft.gridSquare}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, gridSquare: e.target.value.toUpperCase() }))
                }
                placeholder="FN03"
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 font-mono text-sm uppercase text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="edit-itu" className="block text-xs font-medium text-slate-700">
                ITU Zone
              </label>
              <input
                id="edit-itu"
                type="text"
                value={draft.ituZone}
                onChange={(e) => setDraft((prev) => ({ ...prev, ituZone: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 font-mono text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              />
            </div>

            <div>
              <label htmlFor="edit-cq" className="block text-xs font-medium text-slate-700">
                CQ Zone
              </label>
              <input
                id="edit-cq"
                type="text"
                value={draft.cqZone}
                onChange={(e) => setDraft((prev) => ({ ...prev, cqZone: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 font-mono text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              />
            </div>

            <div>
              <label htmlFor="edit-license" className="block text-xs font-medium text-slate-700">
                Qualification
              </label>
              <input
                id="edit-license"
                type="text"
                value={draft.licenseClass}
                onChange={(e) => setDraft((prev) => ({ ...prev, licenseClass: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-email" className="block text-xs font-medium text-slate-700">
                Contact Email
              </label>
              <input
                id="edit-email"
                type="email"
                value={draft.email}
                onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              />
            </div>

            <div>
              <label htmlFor="edit-qsl" className="block text-xs font-medium text-slate-700">
                QSL Policy
              </label>
              <input
                id="edit-qsl"
                type="text"
                value={draft.qslInfo}
                onChange={(e) => setDraft((prev) => ({ ...prev, qslInfo: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="edit-bands" className="block text-xs font-medium text-slate-700">
                Active Bands
              </label>
              <input
                id="edit-bands"
                type="text"
                value={draft.bands}
                onChange={(e) => setDraft((prev) => ({ ...prev, bands: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              />
            </div>

            <div>
              <label htmlFor="edit-modes" className="block text-xs font-medium text-slate-700">
                Operating Modes
              </label>
              <input
                id="edit-modes"
                type="text"
                value={draft.modes}
                onChange={(e) => setDraft((prev) => ({ ...prev, modes: e.target.value }))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
              />
            </div>
          </div>

          <div>
            <label htmlFor="edit-bio" className="block text-xs font-medium text-slate-700">
              Station Bio
            </label>
            <textarea
              id="edit-bio"
              rows={3}
              value={draft.bio}
              onChange={(e) => setDraft((prev) => ({ ...prev, bio: e.target.value }))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={handleReset}
              className="whitespace-nowrap shrink-0 text-xs font-medium text-slate-500 hover:text-slate-900 cursor-pointer"
            >
              Reset Defaults
            </button>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="whitespace-nowrap shrink-0 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="whitespace-nowrap shrink-0 rounded-lg bg-red-600 px-5 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors cursor-pointer"
              >
                Save Station
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
