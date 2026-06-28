import React, { useEffect, useState } from "react";
import { FitProfile } from "../types";

interface CompletionScreenProps {
  profile: FitProfile;
  onUpdateProfile: (updated: FitProfile) => void;
  redirectUrl?: string;
}

export const CompletionScreen: React.FC<CompletionScreenProps> = ({
  profile,
  onUpdateProfile,
  redirectUrl = "https://jackie-jeans.vercel.app/",
}) => {
  const [countdown, setCountdown] = useState(3);
  const [isPaused, setIsPaused] = useState(false);
  const [editingField, setEditingField] = useState<string | null>(null);

  // Auto redirect effect
  useEffect(() => {
    if (isPaused || editingField) return;

    if (countdown === 0) {
      window.location.href = redirectUrl;
      return;
    }

    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [countdown, isPaused, editingField, redirectUrl]);

  // Pause when editing
  useEffect(() => {
    if (editingField) {
      setIsPaused(true);
    }
  }, [editingField]);

  // Handle edit updates
  const handleUpdate = (field: keyof FitProfile, value: string | undefined) => {
    const updated = { ...profile, [field]: value };
    onUpdateProfile(updated as FitProfile);
    setEditingField(null);
  };

  const handleUpdateBrandSize = (brand: string, size: string) => {
    const updatedSizes = { ...profile.brandSizes, [brand]: size };
    const updated = { ...profile, brandSizes: updatedSizes };
    onUpdateProfile(updated);
    setEditingField(null);
  };

  // Options lists for inline editing
  const heights = [
    '4\'10"', '4\'11"', '5\'0"', '5\'1"', '5\'2"', '5\'3"', '5\'4"', '5\'5"',
    '5\'6"', '5\'7"', '5\'8"', '5\'9"', '5\'10"', '5\'11"', '6\'0"', '6\'1"', '6\'2"'
  ];
  const waists = Array.from({ length: 52 - 24 + 1 }, (_, i) => `${24 + i} inches`);
  const hips = Array.from({ length: 60 - 32 + 1 }, (_, i) => `${32 + i} inches`);
  const brandSizesOptions = ["24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "35", "36", "38", "40"];
  const frustrations = ["Waist Gap", "Hip Tightness", "Wrong Length", "Thigh Fit", "Rise", "Other"];

  return (
    <div className="flex flex-col items-center justify-between min-h-[90vh] px-4 py-8 max-w-md mx-auto animate-fade-in">
      {/* Success Animation Header */}
      <div className="flex flex-col items-center text-center space-y-4 my-4 animate-slide-up">
        {/* Animated premium checkmark badge */}
        <div className="relative flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500 to-teal-400 text-white shadow-lg shadow-emerald-500/20 animate-bounce">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
          <span className="absolute -inset-1 rounded-full border border-dashed border-emerald-400/40 animate-spin" style={{ animationDuration: "12s" }}></span>
        </div>

        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-denim-950 dark:text-white font-display">
            Fit Profile Created!
          </h2>
          <p className="text-sm text-denim-600 dark:text-denim-400 font-light">
            Thanks! Your personal fit profile is saved.
          </p>
        </div>
      </div>

      {/* Profile Details (Editable summary cards) */}
      <div className="w-full my-4 flex-grow max-h-[480px] overflow-y-auto pr-1 space-y-3 animate-slide-up" style={{ animationDelay: "0.1s" }}>
        <div className="flex items-center justify-between px-2">
          <span className="text-xs font-bold uppercase tracking-wider text-denim-500">Your Fit Profile</span>
          <button
            onClick={() => setIsPaused(!isPaused)}
            className="text-[10px] bg-denim-100 dark:bg-denim-900/60 text-denim-700 dark:text-denim-300 px-2.5 py-1 rounded-md font-semibold hover:bg-denim-200 dark:hover:bg-denim-950 transition-colors"
          >
            {isPaused ? "Resume Redirect" : "Pause Redirect"}
          </button>
        </div>

        <div className="glass-card rounded-2xl p-4 border border-white/20 dark:border-white/5 space-y-3.5 divide-y divide-denim-100/50 dark:divide-white/5">
          {/* Height */}
          <div className="flex items-center justify-between pt-0">
            <div>
              <span className="text-xs text-denim-500 font-light">Height</span>
              {editingField === "height" ? (
                <div className="relative mt-1">
                  <select
                    value={profile.height}
                    onChange={(e) => handleUpdate("height", e.target.value)}
                    className="p-1 text-sm bg-white dark:bg-slate-900 border rounded focus:outline-none"
                    autoFocus
                    onBlur={() => setEditingField(null)}
                  >
                    {heights.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              ) : (
                <div className="text-sm font-semibold text-denim-950 dark:text-white mt-0.5">{profile.height}</div>
              )}
            </div>
            {editingField !== "height" && (
              <button onClick={() => setEditingField("height")} className="text-xs text-denim-600 dark:text-denim-400 hover:underline">Edit</button>
            )}
          </div>

          {/* Weight */}
          <div className="flex items-center justify-between pt-3">
            <div>
              <span className="text-xs text-denim-500 font-light">Weight</span>
              {editingField === "weight" ? (
                <div className="mt-1 flex items-center space-x-1">
                  <input
                    type="number"
                    defaultValue={profile.weight ? parseInt(profile.weight) : ""}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        const val = (e.currentTarget.value).trim();
                        handleUpdate("weight", val ? `${val} lbs` : undefined);
                      }
                    }}
                    onBlur={(e) => {
                      const val = (e.target.value).trim();
                      handleUpdate("weight", val ? `${val} lbs` : undefined);
                    }}
                    className="p-1 w-20 text-sm bg-white dark:bg-slate-900 border rounded focus:outline-none"
                    autoFocus
                  />
                  <span className="text-xs text-denim-500">lbs</span>
                </div>
              ) : (
                <div className="text-sm font-semibold text-denim-950 dark:text-white mt-0.5">{profile.weight || "Skipped"}</div>
              )}
            </div>
            {editingField !== "weight" && (
              <button onClick={() => setEditingField("weight")} className="text-xs text-denim-600 dark:text-denim-400 hover:underline">Edit</button>
            )}
          </div>

          {/* Waist */}
          <div className="flex items-center justify-between pt-3">
            <div>
              <span className="text-xs text-denim-500 font-light">Waist Measurement</span>
              {editingField === "waist" ? (
                <div className="mt-1">
                  <select
                    value={profile.waist}
                    onChange={(e) => handleUpdate("waist", e.target.value)}
                    className="p-1 text-sm bg-white dark:bg-slate-900 border rounded focus:outline-none"
                    autoFocus
                    onBlur={() => setEditingField(null)}
                  >
                    {waists.map((w) => <option key={w} value={w}>{w}</option>)}
                  </select>
                </div>
              ) : (
                <div className="text-sm font-semibold text-denim-950 dark:text-white mt-0.5">{profile.waist}</div>
              )}
            </div>
            {editingField !== "waist" && (
              <button onClick={() => setEditingField("waist")} className="text-xs text-denim-600 dark:text-denim-400 hover:underline">Edit</button>
            )}
          </div>

          {/* Hip */}
          <div className="flex items-center justify-between pt-3">
            <div>
              <span className="text-xs text-denim-500 font-light">Hip Measurement</span>
              {editingField === "hip" ? (
                <div className="mt-1">
                  <select
                    value={profile.hip}
                    onChange={(e) => handleUpdate("hip", e.target.value)}
                    className="p-1 text-sm bg-white dark:bg-slate-900 border rounded focus:outline-none"
                    autoFocus
                    onBlur={() => setEditingField(null)}
                  >
                    {hips.map((h) => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              ) : (
                <div className="text-sm font-semibold text-denim-950 dark:text-white mt-0.5">{profile.hip}</div>
              )}
            </div>
            {editingField !== "hip" && (
              <button onClick={() => setEditingField("hip")} className="text-xs text-denim-600 dark:text-denim-400 hover:underline">Edit</button>
            )}
          </div>

          {/* Waist Fit Preference */}
          <div className="flex items-center justify-between pt-3">
            <div>
              <span className="text-xs text-denim-500 font-light">Waist Fit Preference</span>
              {editingField === "waistFit" ? (
                <div className="mt-1">
                  <select
                    value={profile.waistFit}
                    onChange={(e) => handleUpdate("waistFit", e.target.value)}
                    className="p-1 text-sm bg-white dark:bg-slate-900 border rounded focus:outline-none"
                    autoFocus
                    onBlur={() => setEditingField(null)}
                  >
                    {["Snug", "Slightly Relaxed", "Relaxed"].map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="text-sm font-semibold text-denim-950 dark:text-white mt-0.5">{profile.waistFit}</div>
              )}
            </div>
            {editingField !== "waistFit" && (
              <button onClick={() => setEditingField("waistFit")} className="text-xs text-denim-600 dark:text-denim-400 hover:underline">Edit</button>
            )}
          </div>

          {/* Rise */}
          <div className="flex items-center justify-between pt-3">
            <div>
              <span className="text-xs text-denim-500 font-light">Waistband Position (Rise)</span>
              {editingField === "rise" ? (
                <div className="mt-1">
                  <select
                    value={profile.rise}
                    onChange={(e) => handleUpdate("rise", e.target.value)}
                    className="p-1 text-sm bg-white dark:bg-slate-900 border rounded focus:outline-none"
                    autoFocus
                    onBlur={() => setEditingField(null)}
                  >
                    {["High Rise", "Mid Rise", "Low Rise"].map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="text-sm font-semibold text-denim-950 dark:text-white mt-0.5">{profile.rise}</div>
              )}
            </div>
            {editingField !== "rise" && (
              <button onClick={() => setEditingField("rise")} className="text-xs text-denim-600 dark:text-denim-400 hover:underline">Edit</button>
            )}
          </div>

          {/* Thigh Fit */}
          <div className="flex items-center justify-between pt-3">
            <div>
              <span className="text-xs text-denim-500 font-light">Thigh Silhouette Fit</span>
              {editingField === "thighFit" ? (
                <div className="mt-1">
                  <select
                    value={profile.thighFit}
                    onChange={(e) => handleUpdate("thighFit", e.target.value)}
                    className="p-1 text-sm bg-white dark:bg-slate-900 border rounded focus:outline-none"
                    autoFocus
                    onBlur={() => setEditingField(null)}
                  >
                    {["Fitted", "Relaxed", "Loose"].map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="text-sm font-semibold text-denim-950 dark:text-white mt-0.5">{profile.thighFit}</div>
              )}
            </div>
            {editingField !== "thighFit" && (
              <button onClick={() => setEditingField("thighFit")} className="text-xs text-denim-600 dark:text-denim-400 hover:underline">Edit</button>
            )}
          </div>

          {/* Brand Sizes */}
          {profile.brands.length > 0 && (
            <div className="pt-3">
              <span className="text-xs text-denim-500 font-light block mb-1">Previous Brand Sizes</span>
              <div className="grid grid-cols-2 gap-1.5 mt-0.5">
                {profile.brands.map((brand) => (
                  <div key={brand} className="flex items-center justify-between p-2 bg-denim-50 dark:bg-slate-900/60 rounded-lg border border-denim-100/30">
                    <span className="text-xs text-denim-800 dark:text-denim-200 truncate pr-1">{brand}</span>
                    {editingField === `brandSize_${brand}` ? (
                      <select
                        value={profile.brandSizes[brand] || ""}
                        onChange={(e) => handleUpdateBrandSize(brand, e.target.value)}
                        className="p-0.5 text-xs bg-white dark:bg-slate-800 border rounded focus:outline-none"
                        autoFocus
                        onBlur={() => setEditingField(null)}
                      >
                        {brandSizesOptions.map((sz) => <option key={sz} value={sz}>{sz}</option>)}
                      </select>
                    ) : (
                      <button
                        onClick={() => setEditingField(`brandSize_${brand}`)}
                        className="text-xs font-semibold text-denim-700 dark:text-denim-300 hover:underline"
                      >
                        Size: {profile.brandSizes[brand] || "N/A"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Frustrations */}
          <div className="flex items-center justify-between pt-3">
            <div>
              <span className="text-xs text-denim-500 font-light">Main Denim Frustration</span>
              {editingField === "frustration" ? (
                <div className="mt-1">
                  <select
                    value={frustrations.includes(profile.frustration) ? profile.frustration : "Other"}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val !== "Other") {
                        handleUpdate("frustration", val);
                      } else {
                        handleUpdate("frustration", "Other");
                      }
                    }}
                    className="p-1 text-sm bg-white dark:bg-slate-900 border rounded focus:outline-none"
                    autoFocus
                    onBlur={() => setEditingField(null)}
                  >
                    {frustrations.map((f) => (
                      <option key={f} value={f}>{f}</option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="text-sm font-semibold text-denim-950 dark:text-white mt-0.5">{profile.frustration}</div>
              )}
            </div>
            {editingField !== "frustration" && (
              <button onClick={() => setEditingField("frustration")} className="text-xs text-denim-600 dark:text-denim-400 hover:underline">Edit</button>
            )}
          </div>
        </div>
      </div>

      {/* Redirect countdown card */}
      <div className="w-full space-y-4 animate-slide-up" style={{ animationDelay: "0.2s" }}>
        <div className="p-4 bg-denim-50 dark:bg-slate-900/60 border border-denim-100/50 dark:border-white/5 rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-denim-100 dark:bg-denim-900/80 text-denim-800 dark:text-denim-200">
              <span className="text-xs font-bold">{countdown}</span>
              <svg className="absolute inset-0 w-8 h-8 text-denim-400 animate-spin" style={{ animationDuration: "3s" }} fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
            </div>
            <div className="text-xs text-denim-700 dark:text-denim-300">
              {isPaused ? "Redirect paused for edits" : "Redirecting to store..."}
            </div>
          </div>

          <a
            href={redirectUrl}
            className="text-xs font-bold text-denim-700 dark:text-denim-300 hover:text-denim-950 dark:hover:text-white flex items-center space-x-1"
          >
            <span>Go Now</span>
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </a>
        </div>
      </div>
    </div>
  );
};
