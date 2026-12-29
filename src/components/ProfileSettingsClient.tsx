"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  Camera,
  Check,
  ExternalLink,
  Loader2,
  Save,
  ShieldCheck,
  Trash2,
} from "lucide-react";
import { CopyProfileLinkButton } from "@/components/CopyProfileLinkButton";
import type { PublicProfileInfo } from "@/lib/profile";

function getInitials(name: string, username: string): string {
  const source = name.trim() || username || "IN";
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

async function compressImageToAvatarDataUrl(file: File): Promise<string> {
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    throw new Error("Please select a PNG, JPEG, or WebP image.");
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Image must be smaller than 8 MB.");
  }

  const bitmap = await createImageBitmap(file);
  try {
    const size = 192;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Could not process image in this browser.");

    // Center-crop square
    const side = Math.min(bitmap.width, bitmap.height);
    const sx = Math.floor((bitmap.width - side) / 2);
    const sy = Math.floor((bitmap.height - side) / 2);
    ctx.drawImage(bitmap, sx, sy, side, side, 0, 0, size, size);

    // Prefer compact WebP, fall back to JPEG
    let dataUrl = canvas.toDataURL("image/webp", 0.82);
    if (!dataUrl.startsWith("data:image/webp")) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.84);
    }
    if (dataUrl.length > 115_000) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.65);
    }
    return dataUrl;
  } finally {
    bitmap.close();
  }
}

export function ProfileSettingsClient({
  initialProfile,
  initialUsernameChanges,
  maxUsernameChanges,
  accountDisplayName,
  accountImageUrl,
}: {
  initialProfile: PublicProfileInfo | null;
  initialUsernameChanges: number;
  maxUsernameChanges: number;
  accountDisplayName: string;
  accountImageUrl: string;
}) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [username, setUsername] = useState(initialProfile?.username ?? "");
  const [usernameChanges, setUsernameChanges] = useState(initialUsernameChanges);
  const [displayName, setDisplayName] = useState(
    initialProfile?.displayName || accountDisplayName || ""
  );
  const [avatarUrl, setAvatarUrl] = useState(
    initialProfile ? initialProfile.avatarUrl : accountImageUrl
  );
  const [bio, setBio] = useState(initialProfile?.bio ?? "");

  const [savedProfile, setSavedProfile] = useState<PublicProfileInfo | null>(
    initialProfile
  );
  const [saving, setSaving] = useState(false);
  const [processingPhoto, setProcessingPhoto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const remainingChanges = Math.max(0, maxUsernameChanges - usernameChanges);
  const isUsernameLocked = Boolean(savedProfile) && remainingChanges === 0;

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setProcessingPhoto(true);
    setError(null);
    try {
      const compressed = await compressImageToAvatarDataUrl(file);
      setAvatarUrl(compressed);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not process selected photo."
      );
    } finally {
      setProcessingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSavedNotice(false);

    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          displayName,
          avatarUrl,
          bio,
        }),
      });
      const data = (await res.json()) as {
        profile?: PublicProfileInfo;
        usernameChanges?: number;
        error?: string;
      };
      if (!res.ok || !data.profile) {
        setError(data.error || "Could not save profile.");
        return;
      }
      const avatarOrNameChanged =
        avatarUrl !== (savedProfile?.avatarUrl ?? accountImageUrl) ||
        displayName.trim() !==
          (savedProfile?.displayName ?? accountDisplayName).trim();

      setSavedProfile(data.profile);
      setUsername(data.profile.username);
      if (typeof data.usernameChanges === "number") {
        setUsernameChanges(data.usernameChanges);
      }
      setDisplayName(data.profile.displayName);
      setAvatarUrl(data.profile.avatarUrl);
      setSavedNotice(true);
      if (avatarOrNameChanged) {
        window.setTimeout(() => window.location.reload(), 400);
      } else {
        window.setTimeout(() => setSavedNotice(false), 2500);
      }
    } catch {
      setError("Network error while saving profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="rounded-2xl border border-[#2C2D3A] bg-[#21222D] p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#2C2D3A] pb-4">
        <div>
          <h2 className="text-base font-bold text-white">
            Shareable Invaria Profile
          </h2>
          <p className="mt-0.5 text-xs text-[#87888C]">
            Pick a username to get your shareable{" "}
            <span className="font-mono text-[#A9DFD8]">
              /profile/username
            </span>{" "}
            link. Anyone with the link can view your verified mastery stats —
            never your email, code, or private notes.
          </p>
        </div>

        {savedProfile && (
          <div className="flex flex-wrap items-center gap-2">
            <CopyProfileLinkButton username={savedProfile.username} compact />
            <Link
              href={`/profile/${savedProfile.username}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#2C2D3A] bg-[#171821] px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#A9DFD8]/45 hover:text-white"
            >
              Open Public Profile
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-5">
        {/* Profile Photo Picker */}
        <div className="flex flex-wrap items-center gap-4">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={displayName || username || "Profile photo"}
              className="h-16 w-16 shrink-0 rounded-2xl border border-[#A9DFD8]/35 bg-[#171821] object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#A9DFD8]/35 bg-[#171821] font-mono text-lg font-bold text-[#A9DFD8]">
              {getInitials(displayName, username)}
            </div>
          )}

          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handlePhotoSelect}
                className="hidden"
              />
              <button
                type="button"
                disabled={processingPhoto}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#2C2D3A] bg-[#171821] px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#A9DFD8]/45 hover:text-white disabled:opacity-50"
              >
                {processingPhoto ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#A9DFD8]" />
                ) : (
                  <Camera className="h-3.5 w-3.5 text-[#A9DFD8]" />
                )}
                Change Photo
              </button>

              {avatarUrl && (
                <button
                  type="button"
                  onClick={() => setAvatarUrl("")}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#2C2D3A] bg-transparent px-2.5 py-1.5 text-xs text-[#87888C] transition hover:border-rose-500/40 hover:text-rose-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>
            <p className="text-[10px] text-[#87888C]">
              PNG, JPEG, or WebP. Automatically cropped to a crisp square — hit
              Save Profile to apply.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="profile-username"
              className="block text-xs font-medium text-zinc-300"
            >
              Username <span className="text-[#FEB95A]">*</span>
            </label>
            <div
              className={`mt-1.5 flex items-center overflow-hidden rounded-xl border bg-[#171821] ${
                isUsernameLocked
                  ? "border-[#2C2D3A]/60 opacity-70"
                  : "border-[#2C2D3A] focus-within:border-[#A9DFD8]/60"
              }`}
            >
              <span className="shrink-0 border-r border-[#2C2D3A] px-2.5 py-2 font-mono text-[11px] text-[#87888C]">
                /profile/
              </span>
              <input
                id="profile-username"
                type="text"
                required
                disabled={isUsernameLocked}
                minLength={3}
                maxLength={24}
                value={username}
                onChange={(e) =>
                  setUsername(
                    e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, "")
                  )
                }
                placeholder="your-handle"
                className="w-full min-w-0 bg-transparent px-3 py-2 font-mono text-xs text-white placeholder:text-zinc-600 outline-none disabled:cursor-not-allowed"
              />
            </div>
            <p className="mt-1 text-[10px] text-[#87888C]">
              {!savedProfile
                ? `3–24 lowercase chars. You can change it up to ${maxUsernameChanges} times after setting it.`
                : isUsernameLocked
                  ? `Username locked (${maxUsernameChanges}/${maxUsernameChanges} changes used).`
                  : `${remainingChanges} username ${
                      remainingChanges === 1 ? "change" : "changes"
                    } remaining (old username is removed on change).`}
            </p>
          </div>

          <div>
            <label
              htmlFor="profile-display-name"
              className="block text-xs font-medium text-zinc-300"
            >
              Display Name
            </label>
            <input
              id="profile-display-name"
              type="text"
              maxLength={60}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Subhamoy Datta"
              className="mt-1.5 w-full rounded-xl border border-[#2C2D3A] bg-[#171821] px-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none focus:border-[#A9DFD8]/60"
            />
            <p className="mt-1 text-[10px] text-[#87888C]">
              Defaults to your account name — edit anytime.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="profile-bio"
            className="block text-xs font-medium text-zinc-300"
          >
            Short Bio
          </label>
          <textarea
            id="profile-bio"
            rows={2}
            maxLength={280}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="e.g. 3rd year CS student practicing DSA patterns & System Design..."
            className="mt-1.5 w-full resize-none rounded-xl border border-[#2C2D3A] bg-[#171821] px-3 py-2 text-xs text-white placeholder:text-zinc-600 outline-none focus:border-[#A9DFD8]/60"
          />
        </div>

        {error && (
          <p className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs text-rose-300">
            {error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#87888C]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#A9DFD8]" />
            Email, code solutions, scratchpad &amp; AI chats are never shown.
          </span>

          <button
            type="submit"
            disabled={saving || processingPhoto}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#A9DFD8] px-4 py-2 text-xs font-semibold text-[#171821] transition hover:opacity-90 disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Saving...
              </>
            ) : savedNotice ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Saved!
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                Save Profile
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  );
}
