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
        return `rounded-full px-3 py-2 transition-[background-color,color,box-shadow] duration-200 ${
            isActive(href)
                ? "bg-pink-50 text-pink-800 ring-1 ring-pink-200"
                : "text-slate-800 hover:bg-emerald-50 hover:text-slate-900"
        }`;
    }

    function desktopActionClass(href: string) {
        return `inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-semibold text-emerald-900 shadow-sm transition-[transform,background-color,box-shadow] duration-200 active:scale-[0.97] ${
            isActive(href) ? "bg-pink-50 ring-1 ring-pink-200" : "bg-emerald-100 hover:-translate-y-0.5 hover:bg-pink-50"
        }`;
    }

    function mobileLinkClass(href: string, variant: "quiet" | "action" = "quiet") {
        if (isActive(href)) {
            return "block rounded-xl border border-pink-200 bg-pink-50 px-5 py-3 text-center font-semibold text-pink-800 transition-colors duration-200";
        }

        if (variant === "action") {
            return "block rounded-xl border border-emerald-300 bg-emerald-100 px-5 py-3 text-center font-semibold text-emerald-900 transition-colors duration-200 hover:bg-pink-50";
        }

        return "block rounded-xl border border-emerald-200 bg-white px-5 py-3 text-center font-semibold text-slate-800 transition-colors duration-200 hover:border-pink-200 hover:bg-pink-50";
    }

    function toggleMenu() {
        setMenuOpen((prev) => !prev);
    }

    useEffect(() => {
        localStorage.removeItem("token");
        const savedTheme = localStorage.getItem("lilly.theme");
        const darkMode = savedTheme ? savedTheme === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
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
        <header className="fixed top-0 left-0 right-0 z-50 w-full border-b border-emerald-900/10 bg-white/90 backdrop-blur-xl shadow-sm shadow-emerald-950/5">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                {/* Logo */}
                <Link href={'/'}>
                    <div className="flex items-center gap-2">
                        <HeartHandshake className="w-6 h-6 text-pink-700" />
                        <h1 className="text-xl font-bold tracking-[-0.03em] text-slate-900">Lilly.online</h1>
                    </div>
                </Link>
                {/* Desktop Nav */}
                <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-800">
                    <Link href="/" className={desktopLinkClass("/")}>
                        Home
                    </Link>
                    <Link href="/chat" className={desktopLinkClass("/chat")}>
                        Chat
                    </Link>
                    <Link href="/journal" className={desktopLinkClass("/journal")}>
                        Journal
                    </Link>
                    <Link href="/moodboard" className={desktopLinkClass("/moodboard")}>
                        Moodboard
                    </Link>
                    {!nickname && (
                        <Link href="/signup" className={desktopLinkClass("/signup")}>
                            Sign Up
                        </Link>
                    )}

                    <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"} title={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}>
                        {isDarkMode ? <Sun className="size-5" /> : <Moon className="size-5" />}
                    </Button>

                    {nickname ? (
                        <>
                            <div className="flex items-center gap-2 text-slate-900 font-medium">
                                <UserIcon />
                                <p>{nickname}</p>
                            </div>
                            <Button
                                onClick={handleLogout}
                            >
                                Logout
                            </Button>
                        </>
                    ) : (
                        <Link
                            href="/login"
                            className={desktopActionClass("/login")}
                        >
                            Login
                        </Link>
                    )}
                </nav>

                {/* Mobile Menu Button */}
                <div className="flex items-center gap-2 md:hidden">
                    <Button variant="ghost" size="icon" onClick={toggleTheme} aria-label={isDarkMode ? "Switch to light mode" : "Switch to dark mode"}>
                        {isDarkMode ? <Sun className="size-5" /> : <Moon className="size-5" />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={toggleMenu} aria-label="Toggle menu">
                        {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                    </Button>
                </div>
            </div>
{menuOpen && (
    <div className="glass-surface-strong md:hidden space-y-4 border-x-0 px-6 py-4 shadow-2xl shadow-black/20">
        <Link
            href="/"
            onClick={toggleMenu}
            className={mobileLinkClass("/")}
        >
            Home
        </Link>
        <Link
            href="/chat"
            onClick={toggleMenu}
            className={mobileLinkClass("/chat")}
        >
            Chat
        </Link>
        <Link
            href="/journal"
            onClick={toggleMenu}
            className={mobileLinkClass("/journal")}
        >
            Journal
        </Link>
        <Link
            href="/moodboard"
            onClick={toggleMenu}
            className={mobileLinkClass("/moodboard")}
        >
            Moodboard
        </Link>
        {!nickname && (
            <Link
                href="/signup"
                onClick={toggleMenu}
                className={mobileLinkClass("/signup", "action")}
            >
                Sign Up
            </Link>
        )}

        {nickname ? (
            <>
                <div className="rounded-xl border border-emerald-900/10 bg-emerald-50/90 px-4 py-3 text-center text-sm font-medium text-slate-900">
                    Hi {nickname}
                </div>
                <Button
                    onClick={() => {
                        handleLogout();
                        toggleMenu();
                    }}
                    className="w-full rounded-xl"
                >
                    Logout
                </Button>
            </>
        ) : (
            <Link
                href="/login"
                onClick={toggleMenu}
                className={mobileLinkClass("/login", "action")}
            >
                Login
            </Link>
        )}
    </div>
)}

                
            
        </header>
    );
}
