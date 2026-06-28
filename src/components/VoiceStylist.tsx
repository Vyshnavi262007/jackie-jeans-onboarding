import React, { useState, useEffect, useRef } from "react";
import { FitProfile } from "../types";

// Supported lists for matching
const heightsMap: Record<string, string> = {
  "four ten": "4'10\"", "four eleven": "4'11\"", "five foot": "5'0\"", "five feet": "5'0\"",
  "five zero": "5'0\"", "five one": "5'1\"", "five foot one": "5'1\"", "five two": "5'2\"",
  "five foot two": "5'2\"", "five three": "5'3\"", "five foot three": "5'3\"", "five four": "5'4\"",
  "five foot four": "5'4\"", "five five": "5'5\"", "five foot five": "5'5\"", "five six": "5'6\"",
  "five foot six": "5'6\"", "five seven": "5'7\"", "five foot seven": "5'7\"", "five eight": "5'8\"",
  "five foot eight": "5'8\"", "five nine": "5'9\"", "five foot nine": "5'9\"", "five ten": "5'10\"",
  "five foot ten": "5'10\"", "five eleven": "5'11\"", "five foot eleven": "5'11\"", "six foot": "6'0\"",
  "six feet": "6'0\"", "six zero": "6'0\"", "six one": "6'1\"", "six foot one": "6'1\"",
  "six two": "6'2\"", "six foot two": "6'2\""
};

const brandsList = [
  "Levi's", "Wrangler", "Lee", "Gap", "American Eagle", "Uniqlo", "Diesel", "Zara",
  "H&M", "Pepe Jeans", "Jack & Jones", "Tommy Hilfiger", "Calvin Klein", "Roadster",
  "Flying Machine", "Only", "Forever 21", "Madewell", "Lucky Brand", "Lee Cooper"
];

interface VoiceStylistProps {
  onComplete: (profile: FitProfile) => void;
  onBackToLanding: () => void;
}

interface ChatBubble {
  sender: "ai" | "user";
  text: string;
}

export const VoiceStylist: React.FC<VoiceStylistProps> = ({
  onComplete,
  onBackToLanding,
}) => {
  // Speech Recognition state
  const [isSupported, setIsSupported] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [liveTranscript, setLiveTranscript] = useState("");
  const [chatLog, setChatLog] = useState<ChatBubble[]>([]);
  const [isMuted, setIsMuted] = useState(false);

  // Flow State
  const [step, setStep] = useState(1);
  const [brandSizeIndex, setBrandSizeIndex] = useState(0);

  // Form profile values accumulation
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [waist, setWaist] = useState("");
  const [hip, setHip] = useState("");
  const [waistFit, setWaistFit] = useState("");
  const [rise, setRise] = useState("");
  const [thighFit, setThighFit] = useState("");
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [brandSizes, setBrandSizes] = useState<Record<string, string>>({});

  // Input fallback text (for manual typing)
  const [manualInput, setManualInput] = useState("");
  const [showManualFallback, setShowManualFallback] = useState(false);

  // References
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const recognitionRef = useRef<any>(null);
  const chatBottomRef = useRef<HTMLDivElement>(null);
  const voiceSynthesisRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Check support on mount
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      setShowManualFallback(true);
    }
  }, []);

  // Initialize Speech Recognition
  useEffect(() => {
    if (!isSupported) return;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const rec = new SpeechRecognition();
    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onstart = () => {
      setIsListening(true);
      setLiveTranscript("");
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (event: any) => {
      let interimTranscript = "";
      let finalTranscript = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setLiveTranscript(interimTranscript || finalTranscript);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onerror = (event: any) => {
      console.error("Speech Recognition Error:", event.error);
      setIsListening(false);
    };

    rec.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = rec;

    // Cleanup on unmount
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
      window.speechSynthesis.cancel();
    };
  }, [isSupported]);

  // Scroll chat window to bottom
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatLog]);

  // Conversational Flow Director
  useEffect(() => {
    // Start with the first question
    askQuestion(step, brandSizeIndex);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, brandSizeIndex]);

  const speakText = (text: string, onEndCallback?: () => void) => {
    window.speechSynthesis.cancel();
    if (isMuted) {
      if (onEndCallback) {
        // Run immediately if muted
        setTimeout(onEndCallback, 1500);
      }
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onend = () => {
      if (onEndCallback) onEndCallback();
    };
    voiceSynthesisRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const askQuestion = (currentStep: number, currentBrandIndex: number) => {
    let questionText = "";
    switch (currentStep) {
      case 1:
        questionText = "Welcome to Jackie Jeans. Let's start with your height. What is your height? For example, five foot eight.";
        break;
      case 2:
        questionText = "Great. Next, what is your weight in pounds? You can say skip if you prefer not to say.";
        break;
      case 3:
        questionText = "What is your waist measurement in inches? Select between twenty four to fifty two inches.";
        break;
      case 4:
        questionText = "What is your hip measurement in inches? Select between thirty two to sixty inches.";
        break;
      case 5:
        questionText = "How do you prefer your jeans to fit at the waist? Snug, slightly relaxed, or relaxed?";
        break;
      case 6:
        questionText = "Where should the waistband sit? High rise, mid rise, or low rise?";
        break;
      case 7:
        questionText = "How should the jeans fit through your thighs? Fitted, relaxed, or loose?";
        break;
      case 8:
        questionText = "Which denim brands have you purchased before? For example, Levis, Wrangler, Gap, Zara. Say done when you are finished.";
        break;
      case 9:
        if (selectedBrands.length > 0 && currentBrandIndex < selectedBrands.length) {
          questionText = `What size do you wear in ${selectedBrands[currentBrandIndex]}?`;
        } else {
          // If no brands are selected, go straight to frustration
          setStep(10);
          return;
        }
        break;
      case 10:
        questionText = "Lastly, what is your biggest frustration when buying jeans? For example, waist gap, hip tightness, wrong length, or rise.";
        break;
      default:
        return;
    }

    // Add to chat log
    setChatLog((prev) => [...prev, { sender: "ai", text: questionText }]);
    
    // Speak aloud and start listening on completion
    speakText(questionText, () => {
      startListening();
    });
  };

  const startListening = () => {
    if (!isSupported || !recognitionRef.current || isListening) return;
    try {
      recognitionRef.current.start();
    } catch (e) {
      console.error(e);
    }
  };

  const stopListeningAndProcess = () => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
    if (liveTranscript) {
      processResponse(liveTranscript);
    }
  };

  const processResponse = (transcriptText: string) => {
    const speechText = transcriptText.trim().toLowerCase();
    
    // Add to chat log
    setChatLog((prev) => [...prev, { sender: "user", text: transcriptText }]);
    setLiveTranscript("");

    let matchedVal = "";
    let speechFeedback = "";

    switch (step) {
      case 1: // Height
        // Match numbers or written heights
        for (const [phrase, code] of Object.entries(heightsMap)) {
          if (speechText.includes(phrase) || speechText.includes(phrase.replace("foot", "").replace("feet", ""))) {
            matchedVal = code;
            break;
          }
        }
        // Fallback numeric check (e.g. "5 8", "5 foot 8")
        if (!matchedVal) {
          const numMatch = speechText.match(/([4-6])\s*(?:foot|feet|ft)?\s*([0-9]|10|11)?/i);
          if (numMatch) {
            const feet = numMatch[1];
            const inches = numMatch[2] || "0";
            matchedVal = `${feet}'${inches}"`;
          }
        }

        if (matchedVal) {
          setHeight(matchedVal);
          speechFeedback = `Great! I heard height ${matchedVal}.`;
          speakText(speechFeedback, () => setStep(2));
        } else {
          askAgain("I didn't quite get your height. Could you repeat that? For example, five foot ten.");
        }
        break;

      case 2: // Weight
        if (speechText.includes("skip") || speechText.includes("no") || speechText.includes("don't want")) {
          setWeight("");
          speechFeedback = "Understood. Let's skip that.";
          speakText(speechFeedback, () => setStep(3));
        } else {
          const weightNum = speechText.match(/\d+/);
          if (weightNum && parseInt(weightNum[0]) > 50 && parseInt(weightNum[0]) < 400) {
            const wVal = weightNum[0];
            setWeight(wVal);
            speechFeedback = `Got it, weight ${wVal} pounds.`;
            speakText(speechFeedback, () => setStep(3));
          } else {
            askAgain("I heard your response but could not parse a valid weight. You can say your weight in pounds or say skip.");
          }
        }
        break;

      case 3: // Waist
        const waistNum = speechText.match(/\d+/);
        if (waistNum && parseInt(waistNum[0]) >= 24 && parseInt(waistNum[0]) <= 52) {
          const wVal = `${waistNum[0]} inches`;
          setWaist(wVal);
          speechFeedback = `Okay, waist size ${waistNum[0]} inches.`;
          speakText(speechFeedback, () => setStep(4));
        } else {
          askAgain("Please state your waist size in inches, between twenty four and fifty two.");
        }
        break;

      case 4: // Hip
        const hipNum = speechText.match(/\d+/);
        if (hipNum && parseInt(hipNum[0]) >= 32 && parseInt(hipNum[0]) <= 60) {
          const hVal = `${hipNum[0]} inches`;
          setHip(hVal);
          speechFeedback = `Excellent. Hip size ${hipNum[0]} inches.`;
          speakText(speechFeedback, () => setStep(5));
        } else {
          askAgain("Please state your hip size in inches, between thirty two and sixty.");
        }
        break;

      case 5: // Waist Fit
        if (speechText.includes("snug")) {
          matchedVal = "Snug";
        } else if (speechText.includes("slightly") || speechText.includes("slightly relaxed")) {
          matchedVal = "Slightly Relaxed";
        } else if (speechText.includes("relaxed")) {
          matchedVal = "Relaxed";
        }

        if (matchedVal) {
          setWaistFit(matchedVal);
          speechFeedback = `Confirmed, ${matchedVal} waist fit.`;
          speakText(speechFeedback, () => setStep(6));
        } else {
          askAgain("How should the waist fit? You can say snug, slightly relaxed, or relaxed.");
        }
        break;

      case 6: // Rise
        if (speechText.includes("high")) {
          matchedVal = "High Rise";
        } else if (speechText.includes("mid") || speechText.includes("medium")) {
          matchedVal = "Mid Rise";
        } else if (speechText.includes("low")) {
          matchedVal = "Low Rise";
        }

        if (matchedVal) {
          setRise(matchedVal);
          speechFeedback = `Got it, ${matchedVal}.`;
          speakText(speechFeedback, () => setStep(7));
        } else {
          askAgain("Where should the waistband sit? Say high rise, mid rise, or low rise.");
        }
        break;

      case 7: // Thigh Fit
        if (speechText.includes("fitted") || speechText.includes("tight") || speechText.includes("slim")) {
          matchedVal = "Fitted";
        } else if (speechText.includes("relaxed")) {
          matchedVal = "Relaxed";
        } else if (speechText.includes("loose") || speechText.includes("baggy")) {
          matchedVal = "Loose";
        }

        if (matchedVal) {
          setThighFit(matchedVal);
          speechFeedback = `Perfect. Thighs will be ${matchedVal}.`;
          speakText(speechFeedback, () => setStep(8));
        } else {
          askAgain("Should the thighs be fitted, relaxed, or loose?");
        }
        break;

      case 8: // Brands
        const matchedBrands: string[] = [];
        brandsList.forEach((brand) => {
          // Normalize names for fuzzy matches
          const bNorm = brand.toLowerCase().replace("'", "").replace("&", "and").replace(".", "");
          const sText = speechText.replace("'", "").replace("&", "and").replace(".", "");
          if (sText.includes(bNorm)) {
            matchedBrands.push(brand);
          }
        });

        if (matchedBrands.length > 0) {
          setSelectedBrands(matchedBrands);
          speechFeedback = `Got it. I heard: ${matchedBrands.join(", ")}.`;
          speakText(speechFeedback, () => {
            setBrandSizeIndex(0);
            setStep(9);
          });
        } else if (speechText.includes("none") || speechText.includes("no") || speechText.includes("skip") || speechText.includes("done")) {
          setSelectedBrands([]);
          speechFeedback = "Okay, skipping brand references.";
          speakText(speechFeedback, () => setStep(10));
        } else {
          askAgain("Which brands do you wear? Say Levis, Wrangler, Gap, Zara, or say none to skip.");
        }
        break;

      case 9: // Dynamic Brand Sizes
        const currentBrand = selectedBrands[brandSizeIndex];
        const sizeNum = speechText.match(/\d+/);
        
        if (sizeNum && parseInt(sizeNum[0]) >= 24 && parseInt(sizeNum[0]) <= 40) {
          const sz = sizeNum[0];
          setBrandSizes((prev) => ({ ...prev, [currentBrand]: sz }));
          speechFeedback = `Heard size ${sz} in ${currentBrand}.`;
          speakText(speechFeedback, () => {
            if (brandSizeIndex < selectedBrands.length - 1) {
              setBrandSizeIndex(brandSizeIndex + 1);
            } else {
              setStep(10);
            }
          });
        } else {
          askAgain(`What waist size do you wear in ${currentBrand}? Please state a number between twenty four and forty.`);
        }
        break;

      case 10: // Frustrations
        if (speechText.includes("gap") || speechText.includes("waist gap")) {
          matchedVal = "Waist Gap";
        } else if (speechText.includes("tightness") || speechText.includes("hip tightness")) {
          matchedVal = "Hip Tightness";
        } else if (speechText.includes("length") || speechText.includes("wrong length") || speechText.includes("inseam")) {
          matchedVal = "Wrong Length";
        } else if (speechText.includes("thigh")) {
          matchedVal = "Thigh Fit";
        } else if (speechText.includes("rise")) {
          matchedVal = "Rise";
        } else {
          // Accept whatever they said as "Other"
          matchedVal = transcriptText;
        }

        if (matchedVal) {
          speechFeedback = `Understood. We&apos;ll target ${matchedVal} frustration. Creating your profile.`;
          speakText(speechFeedback, () => {
            // Complete profile
            const profile: FitProfile = {
              height,
              weight: weight ? `${weight} lbs` : undefined,
              waist,
              hip,
              waistFit,
              rise,
              thighFit,
              brands: selectedBrands,
              brandSizes,
              frustration: matchedVal,
            };
            onComplete(profile);
          });
        } else {
          askAgain("What is your biggest frustration? Waist gap, hip tightness, wrong length, rise, or something else?");
        }
        break;

      default:
        break;
    }
  };

  const askAgain = (promptText: string) => {
    setChatLog((prev) => [...prev, { sender: "ai", text: promptText }]);
    speakText(promptText, () => {
      startListening();
    });
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    processResponse(manualInput);
    setManualInput("");
  };

  const getVisualStepNumber = () => {
    if (step <= 8) return step;
    if (step === 9) return 9;
    return 10;
  };

  return (
    <div className="flex flex-col min-h-[92vh] max-w-md mx-auto justify-between px-4 py-6 animate-fade-in">
      {/* Header */}
      <div className="w-full flex items-center justify-between mb-2">
        <button
          onClick={onBackToLanding}
          className="flex items-center space-x-1.5 text-xs md:text-sm font-medium text-denim-600 dark:text-denim-300 hover:text-denim-800 dark:hover:text-white transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
          </svg>
          <span>Exit AI Stylist</span>
        </button>

        <div className="flex items-center space-x-3">
          {/* Mute button */}
          <button
            onClick={() => setIsMuted(!isMuted)}
            className="p-2 bg-denim-100/80 dark:bg-denim-900/60 text-denim-700 dark:text-denim-300 rounded-lg hover:bg-denim-200"
            title={isMuted ? "Unmute AI Stylist" : "Mute AI Stylist"}
          >
            {isMuted ? (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2" />
              </svg>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
              </svg>
            )}
          </button>
          
          <div className="text-xs font-semibold text-denim-800 dark:text-denim-200">
            Step {getVisualStepNumber()} of 10
          </div>
        </div>
      </div>

      {/* Chat Window container */}
      <div className="flex-grow my-4 overflow-y-auto max-h-[380px] p-4 glass-card rounded-3xl border border-white/20 dark:border-white/5 space-y-4 flex flex-col">
        {chatLog.map((chat, idx) => (
          <div
            key={idx}
            className={`flex flex-col max-w-[85%] ${
              chat.sender === "user" ? "self-end items-end" : "self-start items-start"
            } animate-slide-up`}
          >
            <div
              className={`p-3 rounded-2xl text-xs md:text-sm font-medium ${
                chat.sender === "user"
                  ? "bg-gradient-to-r from-denim-700 to-denim-800 text-white rounded-br-none"
                  : "bg-white dark:bg-slate-900 border border-denim-100/50 dark:border-white/5 text-denim-950 dark:text-white rounded-bl-none shadow-sm shadow-denim-200/5"
              }`}
            >
              {chat.text}
            </div>
          </div>
        ))}
        <div ref={chatBottomRef} />
      </div>

      {/* Voice Status, waveform, and controls */}
      <div className="w-full space-y-4">
        {/* Live transcripts / captions box */}
        {isListening && (
          <div className="p-3 bg-denim-50/50 dark:bg-slate-900/40 border border-dashed border-denim-200 dark:border-white/10 rounded-2xl text-center">
            <span className="text-xs font-semibold text-denim-500 uppercase tracking-widest block mb-1">AI Listening</span>
            <p className="text-sm font-medium text-denim-800 dark:text-denim-200 italic animate-pulse">
              &ldquo;{liveTranscript || "Speak your answer now..."}&rdquo;
            </p>
          </div>
        )}

        {/* Action center (Visual wave & microphone button) */}
        <div className="flex flex-col items-center space-y-3">
          {/* Custom audio waveform visualizer when listening */}
          {isListening ? (
            <div className="flex items-center space-x-1 h-8">
              {[0.6, 1.2, 0.4, 1.8, 0.8, 1.4, 0.5, 1.1].map((delay, index) => (
                <div
                  key={index}
                  className="w-1 bg-gradient-to-t from-denim-500 to-denim-700 dark:from-denim-400 dark:to-denim-600 rounded-full animate-ripple"
                  style={{
                    height: "100%",
                    animationDelay: `${delay}s`,
                    animationDuration: "1s"
                  }}
                />
              ))}
            </div>
          ) : (
            <div className="h-8 flex items-center justify-center text-xs text-denim-500 dark:text-denim-400 font-light">
              Press microphone to reply or type manual answer
            </div>
          )}

          <div className="flex items-center justify-center space-x-6 w-full">
            {/* Show manual fallback toggle button */}
            <button
              onClick={() => setShowManualFallback(!showManualFallback)}
              className="p-3 bg-denim-100 dark:bg-denim-900/60 text-denim-700 dark:text-denim-300 rounded-2xl hover:bg-denim-200 transition-all"
              title="Toggle manual keyboard entry"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
              </svg>
            </button>

            {/* Mic trigger button */}
            <button
              onClick={isListening ? stopListeningAndProcess : startListening}
              disabled={!isSupported}
              className={`p-5 rounded-full text-white shadow-lg transition-all duration-300 transform hover:scale-105 ${
                isListening
                  ? "bg-red-500 shadow-red-500/20 animate-pulse"
                  : "bg-gradient-to-tr from-denim-700 to-denim-800 shadow-denim-700/20"
              }`}
            >
              {isListening ? (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z" />
                </svg>
              ) : (
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                </svg>
              )}
            </button>

            {/* Next question trigger manual button */}
            <button
              onClick={() => {
                if (step < 10) setStep(step + 1);
              }}
              className="p-3 bg-denim-100 dark:bg-denim-900/60 text-denim-700 dark:text-denim-300 rounded-2xl hover:bg-denim-200 transition-all"
              title="Next question"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>

        {/* Manual Keyboard Entry Form (Fallback) */}
        {showManualFallback && (
          <form onSubmit={handleManualSubmit} className="flex space-x-2 w-full animate-slide-up">
            <input
              type="text"
              value={manualInput}
              onChange={(e) => setManualInput(e.target.value)}
              placeholder="Type your answer here..."
              className="flex-grow p-3.5 rounded-xl glass-input focus:outline-none text-sm text-denim-950 dark:text-white"
            />
            <button
              type="submit"
              className="px-5 bg-gradient-to-r from-denim-700 to-denim-800 text-white rounded-xl text-xs font-semibold hover:from-denim-800 hover:to-denim-950 transition-colors shadow-md"
            >
              Send
            </button>
          </form>
        )}

        {!isSupported && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 text-amber-800 dark:text-amber-300 text-xs rounded-xl text-center">
            Voice recognition is not fully supported in this browser. Please type your responses manually below.
          </div>
        )}
      </div>
    </div>
  );
};
