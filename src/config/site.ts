import pkg from "../../package.json";
import { ALBUM } from "../data/album";

/** Sourced from package.json — bump the version there (and tag the release to match) to update this everywhere. */
export const SITE_VERSION: string = pkg.version;

/**
 * Single source of truth for the public origin. If the domain ever changes,
 * update this together with `site` in astro.config.mjs, the `Sitemap:` line in
 * public/robots.txt, and the domain defaults in functions/api/contact.ts.
 * AGENTS.md lists the places that must match.
 */
export const SITE_URL = "https://jdmusick.band";
export const SITE_NAME = "JD Musick";
export const SITE_TAGLINE = "Electric blues, soul, and stories that stay after last call.";
/** Genre phrase for prose, and the matching schema.org genre values. */
export const SITE_GENRE_PHRASE = "electric blues and soul";
export const SITE_GENRES = ["Electric blues", "Soul blues"];

/**
 * Cloudflare Turnstile site key for the contact form. The key is public by
 * design and committed so production cannot silently render a form-less page
 * when a build variable is missing. The matching secret must only exist in
 * Cloudflare or .dev.vars. PUBLIC_TURNSTILE_SITE_KEY remains an optional
 * override for another deployment. `||` (not `??`) so an empty value, such as
 * the blank line in .env.example, also falls back to the committed key.
 */
export const TURNSTILE_SITE_KEY: string =
	import.meta.env.PUBLIC_TURNSTILE_SITE_KEY || "0x4AAAAAAE2nkWqLS-ID_LUE";

/**
 * Social and streaming profiles.
 *
 * Spotify and Apple Music are live; the rest stay `href: null` until their
 * real URLs are known. The header, footer and Music page skip null entries
 * entirely, so a profile lights up the moment a URL is pasted in.
 */
export interface SocialLink {
	label: string;
	href: string | null;
	icon: string;
	/**
	 * What the link points at. "album" links (streaming releases) are exposed
	 * as the album's sameAs in structured data; "profile" links belong to the
	 * artist. Defaults to "profile".
	 */
	target?: "album" | "profile";
}

export const SOCIALS: SocialLink[] = [
	{ label: "Spotify", href: ALBUM.spotifyUrl, icon: "simple-icons:spotify", target: "album" },
	{ label: "Apple Music", href: "https://music.apple.com/us/album/the-road-still-knows/6806432947", icon: "simple-icons:applemusic", target: "album" },
	{ label: "YouTube", href: null, icon: "simple-icons:youtube" },
	{ label: "SoundCloud", href: null, icon: "simple-icons:soundcloud" },
	{ label: "Instagram", href: null, icon: "simple-icons:instagram" },
	{ label: "TikTok", href: null, icon: "simple-icons:tiktok" },
	{ label: "Facebook", href: null, icon: "simple-icons:facebook" },
	{ label: "X", href: null, icon: "simple-icons:x" },
];

export const ACTIVE_SOCIALS = SOCIALS.filter(
	(s): s is SocialLink & { href: string } => s.href !== null,
);

/**
 * Public address shown when the contact form can't render. Form messages go to
 * CONTACT_TO_EMAIL (wrangler.toml), not here.
 */
export const CONTACT_EMAIL = "contact@jdmusick.band";
