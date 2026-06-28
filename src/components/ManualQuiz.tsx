import React, { useState, useEffect } from "react";
import { FitProfile } from "../types";

// Dropdown/Option arrays
const heights = [
  '4\'10"', '4\'11"', '5\'0"', '5\'1"', '5\'2"', '5\'3"', '5\'4"', '5\'5"',
  '5\'6"', '5\'7"', '5\'8"', '5\'9"', '5\'10"', '5\'11"', '6\'0"', '6\'1"', '6\'2"'
];

const waists = Array.from({ length: 52 - 24 + 1 }, (_, i) => `${24 + i} inches`);
const hips = Array.from({ length: 60 - 32 + 1 }, (_, i) => `${32 + i} inches`);

const brandSizesOptions = [
  "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "35", "36", "38", "40"
];

const brandsList = [
  "Levi's", "Wrangler", "Lee", "Gap", "American Eagle", "Uniqlo", "Diesel", "Zara",
  "H&M", "Pepe Jeans", "Jack & Jones", "Tommy Hilfiger", "Calvin Klein", "Roadster",
  "Flying Machine", "Only", "Forever 21", "Madewell", "Lucky Brand", "Lee Cooper"
];

const frustrations = [
  "Waist Gap", "Hip Tightness", "Wrong Length", "Thigh Fit", "Rise", "Other"
];

interface ManualQuizProps {
  initialProfile: Partial<FitProfile>;
  onComplete: (profile: FitProfile) => void;
  onBackToLanding: () => void;
}

export const ManualQuiz: React.FC<ManualQuizProps> = ({
  initialProfile,
  onComplete,
  onBackToLanding,
}) => {
  // Local state for answers
  const [height, setHeight] = useState(initialProfile.height || "");
  const [weight, setWeight] = useState(initialProfile.weight || "");
  const [waist, setWaist] = useState(initialProfile.waist || "");
  const [hip, setHip] = useState(initialProfile.hip || "");
  const [waistFit, setWaistFit] = useState(initialProfile.waistFit || "");
  const [rise, setRise] = useState(initialProfile.rise || "");
  const [thighFit, setThighFit] = useState(initialProfile.thighFit || "");
  const [selectedBrands, setSelectedBrands] = useState<string[]>(initialProfile.brands || []);
  const [brandSizes, setBrandSizes] = useState<Record<string, string>>(initialProfile.brandSizes || {});
  const [frustration, setFrustration] = useState(initialProfile.frustration || "");
  const [otherFrustration, setOtherFrustration] = useState("");

  // Quiz step state:
  // Step 1: Height
  // Step 2: Weight
  // Step 3: Waist
  // Step 4: Hip
  // Step 5: Waist preference
  // Step 6: Rise
  // Step 7: Thigh fit
  // Step 8: Brand multi-select
  // Step 9: Dynamic brand sizes (1 sub-step per selected brand)
  // Step 10: Frustration
  const [currentStep, setCurrentStep] = useState(1);
  const [brandSizeIndex, setBrandSizeIndex] = useState(0); // tracks which selected brand size we're asking
  const [error, setError] = useState("");

  // Animation trigger key (re-renders sub-card with slide-up effect on step change)
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    setAnimKey((prev) => prev + 1);
    setError("");
  }, [currentStep, brandSizeIndex]);

  // Determine total steps:
  // 9 base steps + selectedBrands.length dynamic size steps + frustration step
  // Total steps representation:
  // Height (1), Weight (2), Waist (3), Hip (4), Waist Fit (5), Rise (6), Thigh Fit (7), Brands (8),
  // Brand Sizes (9.1 to 9.N), Frustration (10).
  const dynamicSizeStepsCount = selectedBrands.length;
  
  // Normalized visual step number (1 to 10)
  const getVisualStepNumber = () => {
    if (currentStep <= 8) return currentStep;
    if (currentStep === 9) return 9;
    return 10;
  };

  // Percent progress
  const getProgressPercentage = () => {
    const totalSubSteps = 9 + (dynamicSizeStepsCount > 0 ? dynamicSizeStepsCount : 1);
    let completedSubSteps = currentStep - 1;
    if (currentStep === 9) {
      completedSubSteps += (brandSizeIndex / dynamicSizeStepsCount);
    } else if (currentStep > 9) {
      completedSubSteps = totalSubSteps - 1;
    }
    return Math.round((completedSubSteps / totalSubSteps) * 100);
  };

  const handleNext = () => {
    setError("");

    // Validation rules
    if (currentStep === 1 && !height) {
      setError("Please select your height to continue.");
      return;
    }
    if (currentStep === 3 && !waist) {
      setError("Please select your waist size to continue.");
      return;
    }
    if (currentStep === 4 && !hip) {
      setError("Please select your hip size to continue.");
      return;
    }
    if (currentStep === 5 && !waistFit) {
      setError("Please select a waist fit preference.");
      return;
    }
    if (currentStep === 6 && !rise) {
      setError("Please select where the waistband should sit.");
      return;
    }
    if (currentStep === 7 && !thighFit) {
      setError("Please select how jeans should fit through your thighs.");
      return;
    }
    // Brands step is optional, but let's encourage it. If they choose none, step 9 will be skipped.
    if (currentStep === 8) {
      if (selectedBrands.length === 0) {
        // Skip brand sizes entirely and go to frustration step (10)
        setCurrentStep(10);
        return;
      }
      setBrandSizeIndex(0);
      setCurrentStep(9);
      return;
    }

    // Dynamic brand sizes step
    if (currentStep === 9) {
      const currentBrand = selectedBrands[brandSizeIndex];
      const sizeSelected = brandSizes[currentBrand];
      if (!sizeSelected) {
        setError(`Please select your size in ${currentBrand}.`);
        return;
      }
      
      if (brandSizeIndex < selectedBrands.length - 1) {
        setBrandSizeIndex(brandSizeIndex + 1);
      } else {
        setCurrentStep(10);
      }
      return;
    }

    // Frustration step
    if (currentStep === 10) {
      const finalFrustration = frustration === "Other" ? (otherFrustration || "Other") : frustration;
      if (!finalFrustration) {
        setError("Please select or describe your biggest frustration.");
        return;
      }

      // Complete quiz
      const completedProfile: FitProfile = {
        height,
        weight: weight ? `${weight} lbs` : undefined,
        waist,
        hip,
        waistFit,
        rise,
        thighFit,
        brands: selectedBrands,
        brandSizes,
        frustration: finalFrustration,
      };
      onComplete(completedProfile);
      return;
    }

    // Standard increment
    setCurrentStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setError("");
    if (currentStep === 1) {
      onBackToLanding();
      return;
    }
    if (currentStep === 9) {
      if (brandSizeIndex > 0) {
        setBrandSizeIndex(brandSizeIndex - 1);
      } else {
        setCurrentStep(8);
      }
      return;
    }
    if (currentStep === 10) {
      if (selectedBrands.length === 0) {
        setCurrentStep(8);
      } else {
        setCurrentStep(9);
        setBrandSizeIndex(selectedBrands.length - 1);
      }
      return;
    }
    setCurrentStep((prev) => prev - 1);
  };

  const handleSkip = () => {
    if (currentStep === 2) {
      setWeight(""); // Clear any value
      setCurrentStep(3);
    }
  };

  const toggleBrand = (brand: string) => {
    setSelectedBrands((prev) => {
      const isSelected = prev.includes(brand);
      if (isSelected) {
        const nextBrands = prev.filter((b) => b !== brand);
        // Clean up from brandSizes too
        const nextSizes = { ...brandSizes };
        delete nextSizes[brand];
        setBrandSizes(nextSizes);
        return nextBrands;
      } else {
        return [...prev, brand];
      }
    });
  };

  const setBrandSize = (brand: string, size: string) => {
    setBrandSizes((prev) => ({
      ...prev,
      [brand]: size,
    }));
  };

  return (
    <div className="flex flex-col min-h-[92vh] max-w-md mx-auto justify-between px-4 py-6 md:py-10 animate-fade-in">
      {/* Header with back button & progress indicators */}
      <div className="w-full">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={handleBack}
            className="flex items-center space-x-1.5 text-xs md:text-sm font-medium text-denim-600 dark:text-denim-300 hover:text-denim-800 dark:hover:text-white transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
            <span>Back</span>
          </button>
          
          <div className="text-xs font-semibold text-denim-800 dark:text-denim-200">
            Step {getVisualStepNumber()} of 10
          </div>
        </div>

        {/* Progress bar container */}
        <div className="w-full h-1.5 bg-denim-100 dark:bg-denim-950/60 rounded-full overflow-hidden shadow-inner mb-6">
          <div
            className="h-full bg-gradient-to-r from-denim-500 to-denim-700 transition-all duration-500 ease-out"
            style={{ width: `${getProgressPercentage()}%` }}
          />
        </div>
      </div>

      {/* Main glassmorphism question card */}
      <div key={animKey} className="w-full flex-grow flex items-center justify-center py-4 animate-slide-up">
        <div className="w-full p-6 rounded-3xl glass-card border border-white/20 dark:border-white/5 space-y-6 flex flex-col justify-between min-h-[360px]">
          
          <div className="space-y-4">
            {/* Step 1: Height */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <label className="block text-xl font-bold text-denim-950 dark:text-white font-display">
                  What is your height?
                </label>
                <p className="text-xs text-denim-600 dark:text-denim-400 font-light">
                  Height determines the ideal inseam and rise proportions for jeans.
                </p>
                <div className="relative">
                  <select
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="w-full p-4 rounded-xl glass-input appearance-none focus:outline-none text-base text-denim-950 dark:text-white"
                  >
                    <option value="" disabled className="text-denim-400 dark:bg-slate-900">Select height</option>
                    {heights.map((h) => (
                      <option key={h} value={h} className="dark:bg-slate-900">{h}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-denim-500">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Weight */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <label className="block text-xl font-bold text-denim-950 dark:text-white font-display">
                    What is your weight?
                  </label>
                  <span className="text-xs bg-denim-100 dark:bg-denim-900/60 text-denim-600 dark:text-denim-300 px-2 py-0.5 rounded-full uppercase tracking-wider font-light">Optional</span>
                </div>
                <p className="text-xs text-denim-600 dark:text-denim-400 font-light">
                  We use weight to calibrate overall volume and leg thickness recommendations.
                </p>
                <div className="relative flex items-center">
                  <input
                    type="number"
                    pattern="[0-9]*"
                    inputMode="numeric"
                    placeholder="Enter weight in lbs"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="w-full p-4 pr-14 rounded-xl glass-input focus:outline-none text-base text-denim-950 dark:text-white"
                  />
                  <span className="absolute right-4 text-sm font-semibold text-denim-500">lbs</span>
                </div>
              </div>
            )}

            {/* Step 3: Waist Measurement */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <label className="block text-xl font-bold text-denim-950 dark:text-white font-display">
                  Waist measurement
                </label>
                <p className="text-xs text-denim-600 dark:text-denim-400 font-light">
                  Measure around your natural waistline, where you want your waistband to sit.
                </p>
                <div className="relative">
                  <select
                    value={waist}
                    onChange={(e) => setWaist(e.target.value)}
                    className="w-full p-4 rounded-xl glass-input appearance-none focus:outline-none text-base text-denim-950 dark:text-white"
                  >
                    <option value="" disabled className="text-denim-400 dark:bg-slate-900">Select waist size</option>
                    {waists.map((w) => (
                      <option key={w} value={w} className="dark:bg-slate-900">{w}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-denim-500">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Hip Measurement */}
            {currentStep === 4 && (
              <div className="space-y-4">
                <label className="block text-xl font-bold text-denim-950 dark:text-white font-display">
                  Hip measurement
                </label>
                <p className="text-xs text-denim-600 dark:text-denim-400 font-light">
                  Measure around the fullest part of your hips and seat for a pinch-free fit.
                </p>
                <div className="relative">
                  <select
                    value={hip}
                    onChange={(e) => setHip(e.target.value)}
                    className="w-full p-4 rounded-xl glass-input appearance-none focus:outline-none text-base text-denim-950 dark:text-white"
                  >
                    <option value="" disabled className="text-denim-400 dark:bg-slate-900">Select hip size</option>
                    {hips.map((h) => (
                      <option key={h} value={h} className="dark:bg-slate-900">{h}</option>
                    ))}
                  </select>
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-denim-500">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Waist fit preference */}
            {currentStep === 5 && (
              <div className="space-y-4">
                <label className="block text-xl font-bold text-denim-950 dark:text-white font-display">
                  How do you like your jeans to fit at the waist?
                </label>
                <p className="text-xs text-denim-600 dark:text-denim-400 font-light">
                  Choose your comfort level for everyday sitting and moving.
                </p>
                <div className="grid grid-cols-1 gap-3">
                  {["Snug", "Slightly Relaxed", "Relaxed"].map((option) => (
                    <button
                      key={option}
                      onClick={() => setWaistFit(option)}
                      className={`w-full p-4 rounded-2xl border text-left text-sm font-medium transition-all ${
                        waistFit === option
                          ? "border-denim-600 bg-denim-50 text-denim-800 dark:bg-denim-950/40 dark:text-white dark:border-denim-400"
                          : "border-denim-100 dark:border-white/5 hover:border-denim-200 dark:hover:border-white/10 text-denim-800 dark:text-denim-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{option}</span>
                        {waistFit === option && (
                          <div className="w-5 h-5 rounded-full bg-denim-600 dark:bg-denim-400 flex items-center justify-center text-white">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 6: Waistband sit */}
            {currentStep === 6 && (
              <div className="space-y-4">
                <label className="block text-xl font-bold text-denim-950 dark:text-white font-display">
                  Where should the waistband sit?
                </label>
                <p className="text-xs text-denim-600 dark:text-denim-400 font-light">
                  Select your preferred rise style for torso alignment.
                </p>
                <div className="grid grid-cols-1 gap-3">
                  {["High Rise", "Mid Rise", "Low Rise"].map((option) => (
                    <button
                      key={option}
                      onClick={() => setRise(option)}
                      className={`w-full p-4 rounded-2xl border text-left text-sm font-medium transition-all ${
                        rise === option
                          ? "border-denim-600 bg-denim-50 text-denim-800 dark:bg-denim-950/40 dark:text-white dark:border-denim-400"
                          : "border-denim-100 dark:border-white/5 hover:border-denim-200 dark:hover:border-white/10 text-denim-800 dark:text-denim-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{option}</span>
                        {rise === option && (
                          <div className="w-5 h-5 rounded-full bg-denim-600 dark:bg-denim-400 flex items-center justify-center text-white">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 7: Thigh fit */}
            {currentStep === 7 && (
              <div className="space-y-4">
                <label className="block text-xl font-bold text-denim-950 dark:text-white font-display">
                  How should jeans fit through the thighs?
                </label>
                <p className="text-xs text-denim-600 dark:text-denim-400 font-light">
                  Select your leg silhouette comfort level.
                </p>
                <div className="grid grid-cols-1 gap-3">
                  {["Fitted", "Relaxed", "Loose"].map((option) => (
                    <button
                      key={option}
                      onClick={() => setThighFit(option)}
                      className={`w-full p-4 rounded-2xl border text-left text-sm font-medium transition-all ${
                        thighFit === option
                          ? "border-denim-600 bg-denim-50 text-denim-800 dark:bg-denim-950/40 dark:text-white dark:border-denim-400"
                          : "border-denim-100 dark:border-white/5 hover:border-denim-200 dark:hover:border-white/10 text-denim-800 dark:text-denim-200"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>{option}</span>
                        {thighFit === option && (
                          <div className="w-5 h-5 rounded-full bg-denim-600 dark:bg-denim-400 flex items-center justify-center text-white">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        )}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 8: Denim brands purchased before */}
            {currentStep === 8 && (
              <div className="space-y-4">
                <label className="block text-xl font-bold text-denim-950 dark:text-white font-display">
                  Which denim brands have you purchased before?
                </label>
                <p className="text-xs text-denim-600 dark:text-denim-400 font-light">
                  Select any brands you currently own so we can cross-reference their sizes.
                </p>
                <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
                  {brandsList.map((brand) => {
                    const isSelected = selectedBrands.includes(brand);
                    return (
                      <button
                        key={brand}
                        onClick={() => toggleBrand(brand)}
                        className={`p-2.5 rounded-xl border text-left text-xs font-semibold transition-all ${
                          isSelected
                            ? "border-denim-600 bg-denim-100/50 text-denim-950 dark:bg-denim-950/40 dark:text-white dark:border-denim-400"
                            : "border-denim-100 dark:border-white/5 hover:border-denim-200 dark:hover:border-white/10 text-denim-700 dark:text-denim-300"
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <div className={`w-3.5 h-3.5 rounded flex items-center justify-center border ${
                            isSelected ? "bg-denim-600 border-denim-600 dark:bg-denim-400 dark:border-denim-400" : "border-denim-300 dark:border-slate-600"
                          }`}>
                            {isSelected && (
                              <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>
                          <span className="truncate">{brand}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 9: Dynamic Brand Sizes */}
            {currentStep === 9 && selectedBrands.length > 0 && (
              <div className="space-y-4">
                <label className="block text-xl font-bold text-denim-950 dark:text-white font-display">
                  What size do you wear in {selectedBrands[brandSizeIndex]}?
                </label>
                <p className="text-xs text-denim-600 dark:text-denim-400 font-light">
                  Brand size {brandSizeIndex + 1} of {selectedBrands.length} ({selectedBrands[brandSizeIndex]})
                </p>
                <div className="grid grid-cols-4 gap-2 max-h-[220px] overflow-y-auto pr-1">
                  {brandSizesOptions.map((sz) => {
                    const currentBrand = selectedBrands[brandSizeIndex];
                    const isSelected = brandSizes[currentBrand] === sz;
                    return (
                      <button
                        key={sz}
                        onClick={() => setBrandSize(currentBrand, sz)}
                        className={`p-3 rounded-xl border text-center text-sm font-semibold transition-all ${
                          isSelected
                            ? "border-denim-600 bg-denim-600 text-white dark:border-denim-400 dark:bg-denim-400"
                            : "border-denim-100 dark:border-white/5 hover:border-denim-200 dark:hover:border-white/10 text-denim-800 dark:text-denim-200"
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Step 10: Buying frustration */}
            {currentStep === 10 && (
              <div className="space-y-4">
                <label className="block text-xl font-bold text-denim-950 dark:text-white font-display">
                  Biggest frustration buying jeans
                </label>
                <p className="text-xs text-denim-600 dark:text-denim-400 font-light">
                  We will prioritize solving this pain point in your recommended fit shape.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {frustrations.map((option) => (
                    <button
                      key={option}
                      onClick={() => setFrustration(option)}
                      className={`p-3 rounded-xl border text-left text-xs font-semibold transition-all ${
                        frustration === option
                          ? "border-denim-600 bg-denim-100/50 text-denim-950 dark:bg-denim-950/40 dark:text-white dark:border-denim-400"
                          : "border-denim-100 dark:border-white/5 hover:border-denim-200 dark:hover:border-white/10 text-denim-800 dark:text-denim-200"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>

                {frustration === "Other" && (
                  <div className="mt-4 animate-slide-up">
                    <input
                      type="text"
                      value={otherFrustration}
                      onChange={(e) => setOtherFrustration(e.target.value)}
                      placeholder="Please specify your frustration..."
                      className="w-full p-4 rounded-xl glass-input focus:outline-none text-sm text-denim-950 dark:text-white"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Validation Error Banner */}
          {error && (
            <div className="p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 text-red-700 dark:text-red-400 text-xs rounded-xl flex items-center space-x-2 animate-slide-down">
              <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Action buttons (Next / Skip) */}
          <div className="flex items-center space-x-3 pt-4 border-t border-denim-100/50 dark:border-white/5">
            {currentStep === 2 && (
              <button
                onClick={handleSkip}
                className="flex-1 py-3 px-4 rounded-xl border border-denim-200 dark:border-white/10 text-sm font-semibold text-denim-700 dark:text-denim-300 hover:bg-denim-50 dark:hover:bg-slate-900 transition-all text-center"
              >
                Skip
              </button>
            )}
            <button
              onClick={handleNext}
              className="flex-grow py-3.5 px-4 bg-gradient-to-r from-denim-700 to-denim-800 text-white rounded-xl text-sm font-semibold hover:from-denim-800 hover:to-denim-950 transition-all group flex items-center justify-center space-x-2 shadow-md shadow-denim-600/10"
            >
              <span>{currentStep === 10 ? "Create Fit Profile" : "Continue"}</span>
              <svg className="w-4 h-4 transform group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

        </div>
      </div>
    </div>
  );
};
