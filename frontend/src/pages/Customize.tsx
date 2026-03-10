import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui/button";
import {
  MapPin,
  Users,
  Languages,
  Zap,
  MessageSquare,
  ArrowRight,
  Check,
  Upload,
  Sparkles,
  AlertCircle,
  Loader,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { generateVideoText } from "@/lib/videoGeneration";

const locations = [
  { id: "tokyo", name: "Tokyo, Japan", flag: "🇯🇵" },
  { id: "mumbai", name: "Mumbai, India", flag: "🇮🇳" },
  { id: "paris", name: "Paris, France", flag: "🇫🇷" },
  { id: "nyc", name: "New York, USA", flag: "🇺🇸" },
  { id: "dubai", name: "Dubai, UAE", flag: "🇦🇪" },
  { id: "sydney", name: "Sydney, Australia", flag: "🇦🇺" },
  { id: "london", name: "London, UK", flag: "🇬🇧" },
  { id: "rio", name: "Rio de Janeiro, Brazil", flag: "🇧🇷" },
];

const ethnicities = [
  { id: "japanese", name: "Japanese" },
  { id: "indian", name: "Indian" },
  { id: "french", name: "French" },
  { id: "american", name: "American" },
  { id: "arabic", name: "Arabic" },
  { id: "australian", name: "Australian" },
  { id: "british", name: "British" },
  { id: "brazilian", name: "Brazilian" },
];

const languages = [
  { id: "ja", name: "Japanese", native: "日本語" },
  { id: "hi", name: "Hindi", native: "हिन्दी" },
  { id: "fr", name: "French", native: "Français" },
  { id: "en", name: "English", native: "English" },
  { id: "ar", name: "Arabic", native: "العربية" },
  { id: "pt", name: "Portuguese", native: "Português" },
  { id: "es", name: "Spanish", native: "Español" },
  { id: "de", name: "German", native: "Deutsch" },
];

export default function Customize() {
  const [selectedLocation, setSelectedLocation] = useState<string | null>(null);
  const [selectedEthnicity, setSelectedEthnicity] = useState<string | null>(null);
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [locationQuery, setLocationQuery] = useState("");
  const [ethnicityQuery, setEthnicityQuery] = useState("");
  const [languageQuery, setLanguageQuery] = useState("");
  const [mode, setMode] = useState<"action" | "dialogue">("action");
  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();

  // Get data from Create page
  const firstFrameBase64 = (location.state as any)?.firstFrameBase64 || null;
  const pageMode = (location.state as any)?.mode || "upload"; // 'upload' or 'generate'
  const prompt = (location.state as any)?.prompt || null;
  const generatedVideoUrl = (location.state as any)?.generatedVideoUrl || null;

  const isComplete = selectedLocation && selectedEthnicity && selectedLanguage;

  const handleContinue = () => {
    // Pass customization data to Reference page
    navigate("/reference", {
      state: {
        firstFrameBase64,
        pageMode,
        prompt,
        generatedVideoUrl,
        customizeData: {
          location: selectedLocation,
          ethnicity: selectedEthnicity,
          language: selectedLanguage,
          mode,
          referenceImage,
        },
      },
    });
  };

  // For generate mode: generate video with customizations
  const handleGenerateVideo = async () => {
    if (!isComplete) {
      setError("Please select location, ethnicity, and language");
      return;
    }

    if (!prompt) {
      setError("Missing prompt. Please go back and try again.");
      return;
    }

    setIsGenerating(true);
    setError(null);

    try {
      const customizedPrompt = `${prompt}\n\nCustomization: Target location: ${selectedLocation}, Target ethnicity: ${selectedEthnicity}, Target language: ${selectedLanguage}, Mode: ${mode}`;

      const data = await generateVideoText({ prompt: customizedPrompt });

      // Navigate to result with video job details
      navigate("/result", {
        state: {
          videoJobId: data.jobId,
          prompt: customizedPrompt,
          script: data.script,
        },
      });
    } catch (err: any) {
      setError(err?.message || "Failed to generate video");
      console.error("Error generating video:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1 pt-24 pb-16">
        <div className="container mx-auto px-4 max-w-5xl">
          {/* Header */}
          <div className="text-center mb-12">
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-4">
              Customize Your
              <span className="glow-text"> {pageMode === "generate" ? "Video" : "Localization"}</span>
            </h1>
            <p className="text-lg text-muted-foreground">
              {pageMode === "generate" ? "Define your video customizations" : "Define how your video should be transformed"}
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-8 p-4 rounded-xl bg-red-500/20 border border-red-500/50 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-red-100">Error</p>
                <p className="text-sm text-red-200 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* Show prompt/storyline */}
          {prompt && (
            <div className="mb-8 p-4 rounded-xl bg-primary/10 border border-primary/20">
              <p className="text-sm font-medium text-foreground mb-2">
                {pageMode === "generate" ? "Your Prompt:" : "Detected Storyline:"}
              </p>
              <p className="text-sm text-muted-foreground">{prompt}</p>
            </div>
          )}

          <div className="grid lg:grid-cols-2 gap-8">
            {/* Left Column - Selectors */}
            <div className="space-y-6">
              {/* Location */}
              <div className="glass rounded-2xl p-6 border-primary/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Target Location</h3>
                    <p className="text-sm text-muted-foreground">Where should the scene take place?</p>
                  </div>
                </div>
                <div className="mb-4">
                  <input
                    value={locationQuery}
                    onChange={(e) => setLocationQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && locationQuery.trim()) {
                        setSelectedLocation(locationQuery.trim());
                      }
                    }}
                    placeholder="Search or enter custom location..."
                    className="w-full px-3 py-2 rounded-lg bg-muted border border-border focus:border-primary outline-none text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {locations
                    .filter((l) =>
                      l.name.toLowerCase().includes(locationQuery.toLowerCase()) || locationQuery.trim() === ""
                    )
                    .map((location) => (
                      <button
                        key={location.id}
                        onClick={() => setSelectedLocation(location.id)}
                        className={`flex items-center gap-2 p-3 rounded-xl text-left transition-all ${(selectedLocation === location.id || selectedLocation === location.name)
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted hover:bg-muted/80"
                          }`}
                      >
                        <span className="text-lg">{location.flag}</span>
                        <span className="text-sm font-medium truncate">{location.name}</span>
                        {(selectedLocation === location.id || selectedLocation === location.name) && (
                          <Check className="w-4 h-4 ml-auto flex-shrink-0" />
                        )}
                      </button>
                    ))}
                </div>
              </div>

              {/* Ethnicity */}
              <div className="glass rounded-2xl p-6 border-primary/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-glow-secondary/20 flex items-center justify-center">
                    <Users className="w-5 h-5 text-glow-secondary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Target Ethnicity</h3>
                    <p className="text-sm text-muted-foreground">Character appearance adaptation</p>
                  </div>
                </div>
                <div className="mb-4">
                  <input
                    value={ethnicityQuery}
                    onChange={(e) => setEthnicityQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && ethnicityQuery.trim()) {
                        setSelectedEthnicity(ethnicityQuery.trim());
                      }
                    }}
                    placeholder="Search or enter custom ethnicity..."
                    className="w-full px-3 py-2 rounded-lg bg-muted border border-border focus:border-primary outline-none text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {ethnicities
                    .filter((e) => e.name.toLowerCase().includes(ethnicityQuery.toLowerCase()) || ethnicityQuery.trim() === "")
                    .map((ethnicity) => (
                      <button
                        key={ethnicity.id}
                        onClick={() => setSelectedEthnicity(ethnicity.id)}
                        className={`p-3 rounded-xl text-sm font-medium transition-all ${(selectedEthnicity === ethnicity.id || selectedEthnicity === ethnicity.name)
                          ? "bg-glow-secondary/80 text-foreground"
                          : "bg-muted hover:bg-muted/80"
                          }`}
                      >
                        {ethnicity.name}
                      </button>
                    ))}
                </div>
              </div>

              {/* Language */}
              <div className="glass rounded-2xl p-6 border-primary/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                    <Languages className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Target Language</h3>
                    <p className="text-sm text-muted-foreground">For dialogue and subtitles</p>
                  </div>
                </div>
                <div className="mb-4">
                  <input
                    value={languageQuery}
                    onChange={(e) => setLanguageQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && languageQuery.trim()) {
                        setSelectedLanguage(languageQuery.trim());
                      }
                    }}
                    placeholder="Search or enter custom language..."
                    className="w-full px-3 py-2 rounded-lg bg-muted border border-border focus:border-primary outline-none text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {languages
                    .filter((l) => l.name.toLowerCase().includes(languageQuery.toLowerCase()) || languageQuery.trim() === "")
                    .map((language) => (
                      <button
                        key={language.id}
                        onClick={() => setSelectedLanguage(language.id)}
                        className={`flex items-center justify-between p-3 rounded-xl transition-all ${(selectedLanguage === language.id || selectedLanguage === language.name)
                          ? "bg-primary text-primary-foreground"
                          : "bg-muted hover:bg-muted/80"
                          }`}
                      >
                        <span className="text-sm font-medium">{language.name}</span>
                        <span className="text-xs opacity-70">{language.native}</span>
                      </button>
                    ))}
                </div>
              </div>
            </div>

            {/* Right Column - Mode & Reference */}
            <div className="space-y-6">
              {/* Mode Selection */}
              <div className="glass rounded-2xl p-6 border-primary/20">
                <h3 className="font-semibold mb-4">Localization Mode</h3>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => setMode("action")}
                    className={`p-4 rounded-xl border-2 transition-all ${mode === "action"
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                      }`}
                  >
                    <Zap className={`w-8 h-8 mb-3 ${mode === "action" ? "text-primary" : "text-muted-foreground"}`} />
                    <h4 className="font-semibold mb-1">High on Action</h4>
                    <p className="text-xs text-muted-foreground">
                      Best for visual content with minimal dialogue
                    </p>
                  </button>
                  <button
                    onClick={() => setMode("dialogue")}
                    className={`p-4 rounded-xl border-2 transition-all ${mode === "dialogue"
                      ? "border-primary bg-primary/10"
                      : "border-border hover:border-primary/50"
                      }`}
                  >
                    <MessageSquare className={`w-8 h-8 mb-3 ${mode === "dialogue" ? "text-primary" : "text-muted-foreground"}`} />
                    <h4 className="font-semibold mb-1">High on Dialogue</h4>
                    <p className="text-xs text-muted-foreground">
                      Best for speech-heavy content with lip sync
                    </p>
                  </button>
                </div>
              </div>

              {/* Reference Image Upload */}
              <div className="glass rounded-2xl p-6 border-primary/20">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-glow-secondary/20 flex items-center justify-center">
                    <Sparkles className="w-5 h-5 text-glow-secondary" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Reference Face (Optional)</h3>
                    <p className="text-sm text-muted-foreground">Upload a face to use as reference</p>
                  </div>
                </div>
                <label className="block">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && setReferenceImage(e.target.files[0])}
                  />
                  <div className="border-2 border-dashed border-border rounded-xl p-6 text-center cursor-pointer hover:border-primary/50 transition-colors">
                    {referenceImage ? (
                      <div className="flex items-center justify-center gap-3">
                        <Check className="w-5 h-5 text-primary" />
                        <span className="text-sm">{referenceImage.name}</span>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                        <p className="text-sm text-muted-foreground">
                          Click to upload or drag & drop
                        </p>
                      </>
                    )}
                  </div>
                </label>
                <p className="text-xs text-muted-foreground mt-3">
                  Skip this to let AI generate face options for you
                </p>
              </div>

              {/* Summary & Continue */}
              <div className="glass rounded-2xl p-6 border-primary/20">
                <h3 className="font-semibold mb-4">Summary</h3>
                <div className="space-y-2 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Location:</span>
                    <span>{
                      selectedLocation
                        ? (locations.find(l => l.id === selectedLocation)?.name || locations.find(l => l.name === selectedLocation)?.name || selectedLocation)
                        : "Not selected"
                    }</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Ethnicity:</span>
                    <span>{
                      selectedEthnicity
                        ? (ethnicities.find(e => e.id === selectedEthnicity)?.name || ethnicities.find(e => e.name === selectedEthnicity)?.name || selectedEthnicity)
                        : "Not selected"
                    }</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Language:</span>
                    <span>{
                      selectedLanguage
                        ? (languages.find(l => l.id === selectedLanguage)?.name || languages.find(l => l.name === selectedLanguage)?.name || selectedLanguage)
                        : "Not selected"
                    }</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Mode:</span>
                    <span className="capitalize">{mode}</span>
                  </div>
                </div>
                <Button
                  variant="hero"
                  size="lg"
                  className="w-full"
                  disabled={!isComplete || isGenerating}
                  onClick={handleContinue}
                >
                  {isGenerating ? (
                    <>
                      <Loader className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Continue to Reference
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
