"use client";

import { useState } from "react";
import { Brain, ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const tags = [
  "Builder",
  "Creative",
  "Student",
  "Professional",
  "Explorer",
  "Musician",
  "Athlete",
  "Other",
];

const totalSteps = 3;

export default function OnboardingPage() {
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [about, setAbout] = useState("");

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const canContinue =
    (step === 1 && name.trim().length > 0) ||
    (step === 2 && selectedTags.length > 0) ||
    step === 3;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <div className="p-6 flex items-center justify-center">
        <span
          className="text-xl font-bold tracking-tight"
          style={{ fontFamily: "var(--font-display)" }}
        >
          br<span className="text-primary">AI</span>n
        </span>
      </div>

      {/* Progress bar */}
      <div className="max-w-lg mx-auto w-full px-6">
        <div className="flex items-center gap-2 mb-2">
          {Array.from({ length: totalSteps }, (_, i) => (
            <div key={i} className="flex-1 h-1.5 rounded-full overflow-hidden bg-muted">
              <div
                className={cn(
                  "h-full rounded-full transition-all duration-500 ease-out",
                  i + 1 <= step ? "bg-primary w-full" : "w-0"
                )}
              />
            </div>
          ))}
        </div>
        <p className="text-xs text-muted-foreground text-right">
          Step {step} of {totalSteps}
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center px-6 pb-16">
        <div className="w-full max-w-lg">
          <div className="clay-card p-8 sm:p-10">
            {step === 1 && (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
                    <Brain className="size-7 text-primary" />
                  </div>
                  <h1
                    className="text-2xl font-bold tracking-tight"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    What should we call you?
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    This is how your brain will know you.
                  </p>
                </div>
                <Input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="rounded-xl h-12 text-base text-center"
                  autoFocus
                />
              </div>
            )}

            {step === 2 && (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center gap-3 text-center">
                  <h1
                    className="text-2xl font-bold tracking-tight"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    What are you about?
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Pick what resonates. You can always change this later.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {tags.map((tag) => {
                    const isSelected = selectedTags.includes(tag);
                    return (
                      <button
                        key={tag}
                        onClick={() => toggleTag(tag)}
                        className={cn(
                          "h-12 rounded-xl border text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2",
                          isSelected
                            ? "border-primary bg-primary/10 text-primary"
                            : "border-border bg-muted/30 text-muted-foreground hover:border-primary/30 hover:text-foreground"
                        )}
                      >
                        {isSelected && <Check className="size-4" />}
                        {tag}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col items-center gap-3 text-center">
                  <h1
                    className="text-2xl font-bold tracking-tight"
                    style={{ fontFamily: "var(--font-display)" }}
                  >
                    Tell us something about yourself
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Anything you want your brain to know from the start.
                  </p>
                </div>
                <textarea
                  placeholder="I'm a night owl who loves building things..."
                  value={about}
                  onChange={(e) => setAbout(e.target.value)}
                  rows={5}
                  className="w-full rounded-xl border border-border bg-input px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-ring placeholder:text-muted-foreground"
                  autoFocus
                />
              </div>
            )}

            <div className="mt-8 flex justify-end">
              {step < totalSteps ? (
                <Button
                  className="h-11 px-6 rounded-xl text-base gap-2"
                  onClick={() => setStep(step + 1)}
                  disabled={!canContinue}
                >
                  Continue
                  <ArrowRight className="size-4" />
                </Button>
              ) : (
                <Button
                  className="h-11 px-6 rounded-xl text-base gap-2"
                  onClick={() => {
                    // placeholder — will wire to backend later
                    window.location.href = "/dashboard";
                  }}
                >
                  Launch My Brain
                  <ArrowRight className="size-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
