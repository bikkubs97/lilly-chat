// components/Header.tsx
"use client";

import React, { useState, useEffect } from "react";
import { HeartHandshake, Menu, Moon, Sun, UserIcon, X } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const CHAT_SESSION_STORAGE_KEY = "lilly.chatSessionMessages";

export default function Header() {
    const router = useRouter();
    const pathname = usePathname();
    const [menuOpen, setMenuOpen] = useState(false);
    const [nickname, setNickname] = useState<string | null>(null);
    const [isDarkMode, setIsDarkMode] = useState(false);

    function isActive(href: string) {
        if (href === "/") {
            return pathname === "/";
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    }

    function desktopLinkClass(href: string) {
        return `inline-flex items-center rounded-full px-3.5 py-2.5 text-[13px] transition-[background-color,color,box-shadow] duration-200 ${
            isActive(href)
                ? "bg-white text-pink-800 shadow-sm ring-1 ring-pink-200/80"
                : "text-slate-700 hover:bg-white/80 hover:text-slate-900 hover:ring-1 hover:ring-pink-300"
        }`;
    }

    function mobileLinkClass(href: string, variant: "quiet" | "action" = "quiet") {
        if (isActive(href)) {
            return "block rounded-2xl border border-pink-200/80 bg-pink-50 px-5 py-3 text-center font-normal text-pink-800 shadow-sm ring-1 ring-pink-200/80 transition-colors duration-200";
        }

        if (variant === "action") {
            return "block rounded-2xl border border-emerald-300/80 bg-emerald-100 px-5 py-3 text-center font-normal text-emerald-900 transition-colors duration-200 hover:border-pink-300 hover:bg-pink-50 hover:ring-1 hover:ring-pink-300";
        }

        return "block rounded-2xl border border-emerald-200/80 bg-white/75 px-5 py-3 text-center font-normal text-slate-800 transition-colors duration-200 hover:border-pink-300 hover:bg-pink-50 hover:ring-1 hover:ring-pink-300";
    }

    function closeMenu() {
        setMenuOpen(false);
    }

    useEffect(() => {
        localStorage.removeItem("token");
        const savedTheme = localStorage.getItem("lilly.theme");
        const darkMode = savedTheme === "dark";
        document.documentElement.classList.toggle("dark", darkMode);
        setIsDarkMode(darkMode);
        fetch("/api/session").then((response) => response.ok ? response.json() : null)
            .then((session) => setNickname(session?.nickname || null))
            .catch(() => setNickname(null));
    }, []);

    function toggleTheme() {
        const nextDarkMode = !isDarkMode;
        setIsDarkMode(nextDarkMode);
        document.documentElement.classList.toggle("dark", nextDarkMode);
        localStorage.setItem("lilly.theme", nextDarkMode ? "dark" : "light");
    }

    async function saveMoodBeforeLogout() {
        const storedMessages = localStorage.getItem(CHAT_SESSION_STORAGE_KEY);
        if (!storedMessages) return;

        try {
            const messages = JSON.parse(storedMessages);
            const hasUserMessages = Array.isArray(messages) && messages.some((message) => message?.role === "user");

            if (!hasUserMessages) {
                localStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
                return;
            }

            const response = await fetch("/api/moodboard", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages }),
            });

            if (response.ok) {
                localStorage.removeItem(CHAT_SESSION_STORAGE_KEY);
            }
        } catch (error) {
            console.error("Unable to register mood before logout", error);
        }
    }

    async function handleLogout() {
        if (nickname) {
            await saveMoodBeforeLogout();
        }

        await fetch("/api/session", { method: "DELETE" });
        setNickname(null);
        router.push("/login");
    }

    return (
        <header className="fixed inset-x-0 top-0 z-50 w-full border-b border-emerald-900/10 bg-[#faf8f2]/85 shadow-sm shadow-emerald-950/[0.04] backdrop-blur-xl">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
                <Link href="/" className="flex shrink-0 items-center gap-2.5 rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-400 focus-visible:ring-offset-4">
                    <span className="flex size-10 items-center justify-center rounded-full border border-pink-200/70 bg-pink-50 shadow-sm shadow-pink-900/5">
                        <HeartHandshake className="size-5 text-pink-700" aria-hidden="true" />
                    </span>
                    <span className="text-lg font-bold tracking-[-0.04em] text-slate-900 sm:text-xl">Lilly<span className="font-medium text-pink-700">.online</span></span>
                </Link>

                <nav aria-label="Primary navigation" className="hidden items-center gap-3 md:flex">
                    <div className="flex items-center gap-1 rounded-full border border-emerald-900/10 bg-white/55 p-1 shadow-sm shadow-emerald-950/[0.03]">
                        <Link href="/" aria-current={isActive("/") ? "page" : undefined} className={desktopLinkClass("/")}>Home</Link>
                        <Link href="/chat" aria-current={isActive("/chat") ? "page" : undefined} className={desktopLinkClass("/chat")}>Chat</Link>
                        <Link href="/journal" aria-current={isActive("/journal") ? "page" : undefined} className={desktopLinkClass("/journal")}>Journal</Link>
                        <Link href="/moodboard" aria-current={isActive("/moodboard") ? "page" : undefined} className={desktopLinkClass("/moodboard")}>Moodboard</Link>
                        {nickname ? (
                            <>
                            <Link href="/profile" aria-current={isActive("/profile") ? "page" : undefined} className={desktopLinkClass("/profile")}>Profile</Link>
                            <button type="button" title={`Log out ${nickname}`} aria-label={`Log out ${nickname}`} onClick={handleLogout} className={`${desktopLinkClass("/login")} w-40 justify-center gap-2`}>
                                <UserIcon className="size-3.5 shrink-0 text-pink-700" aria-hidden="true" />
                                <span className="max-w-12 truncate">{nickname}</span>
                                <span className="border-l border-emerald-900/15 pl-2">Logout</span>
                            </button>
                            </>
                        ) : (
                            <>
                                <Link href="/signup" aria-current={isActive("/signup") ? "page" : undefined} className={`${desktopLinkClass("/signup")} w-24 justify-center`}>Sign Up</Link>
                                <Link href="/login" aria-current={isActive("/login") ? "page" : undefined} className={`${desktopLinkClass("/login")} w-16 justify-center`}>Login</Link>
                            </>
                        )}
                    </div>

                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-pink-50 hover:ring-1 hover:ring-pink-300" onClick={toggleTheme} aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"} title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}>
                        {isDarkMode ? <Sun className="size-5" /> : <Moon className="size-5" />}
                    </Button>

                </nav>

                <div className="flex shrink-0 items-center gap-1 md:hidden">
                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-pink-50 hover:ring-1 hover:ring-pink-300" onClick={toggleTheme} aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"} title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}>
                        {isDarkMode ? <Sun className="size-5" /> : <Moon className="size-5" />}
                    </Button>
                    <Button variant="ghost" size="icon" className="rounded-full hover:bg-pink-50 hover:ring-1 hover:ring-pink-300" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-primary-navigation">
                        {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
                    </Button>
                </div>
            </div>

            {menuOpen && (
                <nav id="mobile-primary-navigation" aria-label="Mobile navigation" className="glass-surface-strong mx-3 mb-3 space-y-3 rounded-3xl p-4 shadow-xl shadow-emerald-950/10 md:hidden sm:mx-6">
                    <div className="grid grid-cols-2 gap-2">
                        <Link href="/" onClick={closeMenu} className={mobileLinkClass("/")}>Home</Link>
                        <Link href="/chat" onClick={closeMenu} className={mobileLinkClass("/chat")}>Chat</Link>
                        <Link href="/journal" onClick={closeMenu} className={mobileLinkClass("/journal")}>Journal</Link>
                        <Link href="/moodboard" onClick={closeMenu} className={mobileLinkClass("/moodboard")}>Moodboard</Link>
                        {nickname ? (
                            <>
                            <Link href="/profile" onClick={closeMenu} className={mobileLinkClass("/profile")}>Profile</Link>
                            <button type="button" title={`Log out ${nickname}`} aria-label={`Log out ${nickname}`} onClick={() => { void handleLogout(); closeMenu(); }} className="col-span-2 flex items-center justify-center gap-3 rounded-2xl border border-emerald-200/80 bg-white/75 px-5 py-3 text-center font-normal text-slate-800 transition-colors hover:border-pink-300 hover:bg-pink-50 hover:ring-1 hover:ring-pink-300">
                                <UserIcon className="size-4 shrink-0 text-pink-700" aria-hidden="true" />
                                <span className="max-w-40 truncate">{nickname}</span>
                                <span className="border-l border-emerald-900/15 pl-3">Logout</span>
                            </button>
                            </>
                        ) : (
                            <Link href="/signup" onClick={closeMenu} className={mobileLinkClass("/signup")}>Sign Up</Link>
                        )}
                        {!nickname && (
                            <Link href="/login" onClick={closeMenu} className={mobileLinkClass("/login")}>Login</Link>
                        )}
                    </div>
                </nav>
            )}
        </header>
    );
}
