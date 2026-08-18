import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Sparkles, ArrowRight, Zap, Target, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

const features = [
  {
    icon: Zap,
    title: "AI-Powered",
    desc: "Generate personalized brand pitches in seconds using advanced AI.",
  },
  {
    icon: Target,
    title: "Tailored Outreach",
    desc: "Emails customized to your niche, audience, and the brand you're pitching.",
  },
  {
    icon: Clock,
    title: "Save Hours",
    desc: "Stop writing emails from scratch. Focus on creating content instead.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Hero */}
      <section className="flex-1 flex items-center justify-center px-6 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f7edfb] text-[#b25ee3] text-sm font-medium mb-8">
              <Sparkles className="w-4 h-4" />
              AI-Powered Brand Outreach
            </div>

            <h1 className="text-4xl md:text-6xl font-extrabold text-[#0F1B2D] leading-[1.1] tracking-tight mb-6">
              Pitch brands like a
              <br />
              <span className="bg-gradient-to-r from-[#b25ee3] to-[#c87af0] bg-clip-text text-transparent">
                pro creator
              </span>
            </h1>

            <p className="text-lg md:text-xl text-gray-500 leading-relaxed max-w-xl mx-auto mb-10">
              Generate personalized, professional brand outreach emails in seconds.
              Stop guessing what to write — let AI craft the perfect pitch.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to={createPageUrl("GenerateEmail")}>
                <Button className="h-13 px-8 bg-[#b25ee3] hover:bg-[#9b4cc9] text-white rounded-2xl text-base font-semibold shadow-xl shadow-purple-200/50">
                  <Sparkles className="w-5 h-5 mr-2" />
                  Start Generating
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
              <Link to={createPageUrl("Profile")}>
                <Button variant="outline" className="h-13 px-8 rounded-2xl text-base font-medium border-gray-200">
                  Set Up Profile
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="px-6 pb-20">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 + i * 0.1 }}
                className="bg-white rounded-2xl border border-gray-100 p-6 hover:shadow-lg hover:border-gray-200 transition-all duration-300"
              >
                <div className="w-11 h-11 rounded-xl bg-[#f7edfb] flex items-center justify-center mb-4">
                  <feature.icon className="w-5 h-5 text-[#b25ee3]" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}