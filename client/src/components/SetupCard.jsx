import React, { useState, useEffect, useRef } from "react";
import {
  Dices,
  Check,
  X,
  Sparkles,
  Shuffle,
  Target,
  Plus,
  ArrowRight,
  UserCheck,
  Globe2,
  Hash,
  ChevronDown,
  Search
} from "lucide-react";
import { COUNTRIES } from "../data/countries";
import { socket } from "../utils/socket";

const QUICK_INTERESTS = ["Music", "Gaming", "Coding", "Movies", "Anime", "Cricket", "Travel", "Late Night"];

function CountryFlag({ code, emoji }) {
  if (!code || code === "UN") {
    return <span className="text-base leading-none">{emoji || "🌍"}</span>;
  }
  return (
    <img
      src={`https://flagcdn.com/w40/${code.toLowerCase()}.png`}
      alt={code}
      className="w-5 h-3.5 object-cover rounded-[2px] shrink-0 shadow-sm"
      loading="lazy"
    />
  );
}

export default function SetupCard({
  username,
  setUsername,
  gender,
  setGender,
  country,
  setCountry,
  interests,
  setInterests,
  matchMode,
  setMatchMode,
  onStartClick
}) {
  const [availability, setAvailability] = useState({ status: "valid", message: "Available" });
  const [interestInput, setInterestInput] = useState("");
  const [countryOpen, setCountryOpen] = useState(false);
  const [countryQuery, setCountryQuery] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCountryOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  useEffect(() => {
    const trimmed = username.trim();
    if (!trimmed || trimmed.length < 3) {
      setAvailability({ status: "invalid", message: "Min 3 chars" });
      return;
    }

    setAvailability({ status: "checking", message: "Checking..." });
    const timer = setTimeout(() => {
      socket.emit("check_username", trimmed);
    }, 250);

    return () => clearTimeout(timer);
  }, [username]);

  useEffect(() => {
    const handleStatus = (res) => {
      if (res.available) {
        setAvailability({ status: "valid", message: "Available" });
      } else {
        setAvailability({ status: "invalid", message: res.reason || "Taken" });
      }
    };

    socket.on("username_status", handleStatus);
    return () => {
      socket.off("username_status", handleStatus);
    };
  }, []);

  const handleRerollUsername = () => {
    socket.emit("request_new_username");
  };

  const addInterestTag = (raw) => {
    const clean = raw.replace(/,/g, "").trim();
    if (!clean || interests.length >= 8) return;
    const exists = interests.some((item) => item.toLowerCase() === clean.toLowerCase());
    if (!exists) {
      setInterests([...interests, clean.slice(0, 22)]);
    }
  };

  const handleInterestKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addInterestTag(interestInput);
      setInterestInput("");
    } else if (e.key === "Backspace" && !interestInput && interests.length > 0) {
      setInterests(interests.slice(0, -1));
    }
  };

  const handleInterestChange = (e) => {
    const val = e.target.value;
    if (val.includes(",")) {
      const parts = val.split(",");
      parts.slice(0, -1).forEach((p) => addInterestTag(p));
      setInterestInput(parts[parts.length - 1]);
    } else {
      setInterestInput(val);
    }
  };

  const removeInterest = (tagToRemove) => {
    setInterests(interests.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (availability.status === "invalid") return;
    if (interestInput.trim()) {
      addInterestTag(interestInput);
      setInterestInput("");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    onStartClick();
  };

  const filteredCountries = COUNTRIES.filter((c) =>
    c.name.toLowerCase().includes(countryQuery.toLowerCase())
  );

  return (
    <div className="max-w-2xl w-full mx-auto">
      {/* Hero Header */}
      <div className="text-center mb-6 sm:mb-7 px-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/10 text-[11px] sm:text-xs font-medium text-textMuted mb-3.5 shadow-inner">
          <Sparkles className="w-3.5 h-3.5 text-accentPrimary shrink-0" />
          <span>100% Ephemeral • No Login • Zero Logs</span>
        </div>

        <h1 className="text-2xl sm:text-5xl font-extrabold tracking-tight leading-[1.15]">
          Meet Random Strangers.{" "}
          <span className="block sm:inline bg-gradient-to-r from-accentPrimary via-purple-400 to-accentSecondary bg-clip-text text-transparent">
            Vanish Anytime.
          </span>
        </h1>
        <p className="text-xs sm:text-base text-textMuted mt-2.5 max-w-lg mx-auto leading-relaxed">
          Claim an instant disposable ghost handle, match by shared interests or pure luck, and leave zero digital footprint.
        </p>
      </div>

      {/* Main Glass Card */}
      <div className="glass-panel rounded-3xl p-4 sm:p-8 relative w-full">
        <div className="absolute inset-x-10 top-0 h-[1px] bg-gradient-to-r from-transparent via-accentPrimary/60 to-transparent" />

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-5 sm:space-y-6">
          {/* Row 1: Temporary Username */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-textMuted">
                <UserCheck className="w-3.5 h-3.5 text-accentPrimary shrink-0" />
                <span>Ghost Handle</span>
              </label>
              <span
                className={`text-[11px] font-mono px-2 py-0.5 rounded-md flex items-center gap-1 shrink-0 ${
                  availability.status === "valid"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : availability.status === "invalid"
                    ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                    : "text-textMuted"
                }`}
              >
                {availability.status === "valid" && <Check className="w-3 h-3" />}
                {availability.status === "invalid" && <X className="w-3 h-3" />}
                {availability.message}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex-1 min-w-0 flex items-center bg-[#0c0c16] border border-white/10 glow-ring rounded-2xl px-3.5 py-3 transition-all">
                <span className="text-accentPrimary font-mono text-sm mr-1.5 select-none shrink-0">@</span>
                <input
                  type="text"
                  name="ghost_handle_temp"
                  autoComplete="off"
                  spellCheck="false"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  maxLength={20}
                  placeholder="Enter custom handle..."
                  className="w-full min-w-0 bg-transparent text-sm sm:text-base font-mono font-medium text-white placeholder:text-slate-500 outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleRerollUsername}
                title="Roll new random handle"
                className="p-3 sm:p-3.5 rounded-2xl bg-[#0c0c16] border border-white/10 hover:border-accentPrimary/60 hover:bg-accentPrimary/10 text-textMain hover:text-accentPrimary transition-all active:scale-95 shrink-0"
              >
                <Dices className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Row 2: Gender & Custom Flag Country Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-textMuted mb-2">
                Gender
              </label>
              <div className="grid grid-cols-3 gap-1.5 bg-[#0c0c16] p-1.5 rounded-2xl border border-white/10">
                {["Male", "Female", "Other"].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 rounded-xl text-xs font-semibold transition-all ${
                      gender === g
                        ? "bg-gradient-to-r from-accentPrimary to-accentSecondary text-white shadow-md shadow-accentPrimary/25"
                        : "text-textMuted hover:text-white hover:bg-white/[0.04]"
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div ref={dropdownRef} className="relative">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-textMuted mb-2">
                <Globe2 className="w-3.5 h-3.5 text-accentSecondary shrink-0" />
                <span>Location Badge</span>
              </label>

              <button
                type="button"
                onClick={() => {
                  setCountryOpen((prev) => !prev);
                  setCountryQuery("");
                }}
                className="w-full flex items-center justify-between gap-2 bg-[#0c0c16] border border-white/10 hover:border-accentPrimary/60 rounded-2xl px-4 py-3 text-sm font-medium text-white transition-colors"
              >
                <span className="flex items-center gap-2.5 min-w-0 truncate">
                  <CountryFlag code={country.code} emoji={country.flag} />
                  <span className="truncate">{country.name}</span>
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-textMuted shrink-0 transition-transform ${
                    countryOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {countryOpen && (
                <div className="absolute left-0 right-0 mt-2 z-50 rounded-2xl bg-[#10101c] border border-white/15 shadow-2xl overflow-hidden">
                  <div className="flex items-center gap-2 px-3 py-2.5 border-b border-white/10 bg-[#0a0a12]">
                    <Search className="w-3.5 h-3.5 text-textMuted shrink-0" />
                    <input
                      type="text"
                      value={countryQuery}
                      onChange={(e) => setCountryQuery(e.target.value)}
                      placeholder="Search country..."
                      autoFocus
                      className="w-full min-w-0 bg-transparent text-xs text-white placeholder:text-slate-500 outline-none"
                    />
                  </div>
                  <div className="max-h-52 overflow-y-auto py-1">
                    {filteredCountries.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => {
                          setCountry(c);
                          setCountryOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3.5 py-2 text-left text-xs transition-colors ${
                          country.code === c.code
                            ? "bg-accentPrimary/20 text-white font-semibold"
                            : "text-textMuted hover:bg-white/5 hover:text-white"
                        }`}
                      >
                        <CountryFlag code={c.code} emoji={c.flag} />
                        <span className="truncate">{c.name}</span>
                      </button>
                    ))}
                    {filteredCountries.length === 0 && (
                      <div className="px-3.5 py-3 text-xs text-textMuted text-center">
                        No country found
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Row 3: Interest Tags */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-textMuted">
                <Hash className="w-3.5 h-3.5 text-accentPrimary shrink-0" />
                <span>Interests</span>
              </label>
              <span className="text-[11px] font-mono text-textMuted">{interests.length}/8</span>
            </div>

            <div className="min-h-[48px] flex flex-wrap items-center gap-2 bg-[#0c0c16] border border-white/10 glow-ring rounded-2xl px-3.5 py-2.5 transition-all">
              {interests.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-accentPrimary/15 border border-accentPrimary/35 text-xs font-medium text-white"
                >
                  <span className="text-accentPrimary">#</span>
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeInterest(tag)}
                    className="text-slate-400 hover:text-rose-400 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}

              <input
                type="text"
                name="ghost_interests_input"
                autoComplete="off"
                value={interestInput}
                onChange={handleInterestChange}
                onKeyDown={handleInterestKeyDown}
                placeholder={interests.length === 0 ? "Type music, anime, cricket..." : "Add more..."}
                className="flex-1 min-w-[110px] bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {QUICK_INTERESTS.filter(
                (q) => !interests.some((i) => i.toLowerCase() === q.toLowerCase())
              )
                .slice(0, 6)
                .map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => addInterestTag(tag)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.06] text-[11px] font-medium text-textMuted hover:text-white transition-all"
                  >
                    <Plus className="w-3 h-3 text-accentPrimary" />
                    {tag}
                  </button>
                ))}
            </div>
          </div>

          {/* Row 4: Match Mode Cards */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-textMuted mb-2">
              Matchmaking Mode
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              <button
                type="button"
                onClick={() => setMatchMode("random")}
                className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${
                  matchMode === "random"
                    ? "bg-accentPrimary/15 border-accentPrimary shadow-lg shadow-accentPrimary/10"
                    : "bg-[#0c0c16] border-white/10 hover:border-white/20"
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-accentSecondary/15 flex items-center justify-center shrink-0">
                  <Shuffle className="w-4 h-4 text-accentSecondary" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white">Random Match</div>
                  <div className="text-[11px] text-textMuted truncate">Instant global pairing</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMatchMode("interest")}
                className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${
                  matchMode === "interest"
                    ? "bg-accentPrimary/15 border-accentPrimary shadow-lg shadow-accentPrimary/10"
                    : "bg-[#0c0c16] border-white/10 hover:border-white/20"
                }`}
              >
                <div className="w-9 h-9 rounded-xl bg-accentPrimary/15 flex items-center justify-center shrink-0">
                  <Target className="w-4 h-4 text-accentPrimary" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white">Match by Interests</div>
                  <div className="text-[11px] text-textMuted truncate">Shared hobbies first</div>
                </div>
              </button>
            </div>
          </div>

          {/* Primary CTA Button */}
          <button
            type="submit"
            disabled={availability.status === "invalid"}
            className="group w-full py-3.5 sm:py-4 rounded-2xl bg-gradient-to-r from-accentPrimary via-purple-500 to-accentSecondary text-white font-bold text-sm sm:text-base shadow-xl shadow-accentPrimary/25 hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <span>Start Anonymous Chat</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </form>
      </div>
    </div>
  );
}