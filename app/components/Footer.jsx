"use client"
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { MapPin, Mail, Phone } from "lucide-react";
import Link from "next/link";

function FacebookIcon({ size = 22 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.235 2.686.235v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.269h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073Z" />
        </svg>
    );
}


function InstagramIcon({ size = 22 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z" />
            <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
    );
}

// function GithubIcon({ size = 22 }) {
//     return (
//         <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
//             <path d="M12 0C5.373 0 0 5.373 0 12c0 5.303 3.438 9.8 8.205 11.387.6.111.82-.261.82-.579 0-.285-.011-1.04-.016-2.041-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.605-2.665-.304-5.466-1.332-5.466-5.93 0-1.31.469-2.381 1.236-3.221-.124-.303-.536-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.5 11.5 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.655 1.652.243 2.873.119 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222 0 1.604-.015 2.898-.015 3.293 0 .321.216.696.825.578C20.565 21.796 24 17.303 24 12c0-6.627-5.373-12-12-12Z" />
//         </svg>
//     );
// }

function LinkedinIcon({ size = 22 }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286ZM5.337 7.433a2.062 2.062 0 1 1 0-4.124 2.062 2.062 0 0 1 0 4.124ZM7.119 20.452H3.555V9h3.564v11.452ZM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003Z" />
        </svg>
    );
}

export default function Footer() {
    const [settings, setSettings] = useState(null);
    const pathname = usePathname();

    useEffect(() => {
        let active = true;
        const loadSettings = () => {
            fetch("/api/settings")
                .then((res) => (res.ok ? res.json() : null))
                .then((data) => {
                    if (active && data?.settings) setSettings(data.settings);
                })
                .catch(() => { });
        };

        loadSettings();
        window.addEventListener("focus", loadSettings);
        return () => {
            active = false;
            window.removeEventListener("focus", loadSettings);
        };
    }, [pathname]);

    return (
        <footer className="bg-gray-950 text-gray-300">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-12">

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8 sm:gap-10">

                    {/* Column 1: Social Media */}
                    <div>
                        <h2 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-5">
                            Follow Us
                        </h2>

                        <p className="text-sm text-gray-400 mb-5">
                            Connect with us on social media and stay updated.
                        </p>

                        <div className="flex gap-3">
                            <Link
                                href="https://www.facebook.com/p/Laxmi-Automachine-Traders-61570541216481/"
                                aria-label="Facebook"
                                className="w-10 h-10 rounded-lg bg-gray-900 flex items-center justify-center hover:text-blue-500 hover:bg-gray-800 transition"
                            >
                                <FacebookIcon />
                            </Link>

                            <Link
                                href="#"
                                aria-label="Instagram"
                                className="w-10 h-10 rounded-lg bg-gray-900 flex items-center justify-center hover:text-pink-500 hover:bg-gray-800 transition"
                            >
                                <InstagramIcon />
                            </Link>

                            {/* <a href="#" className="hover:text-white transition">
                <GithubIcon />
              </a> */}

                            <Link
                                href="#"
                                aria-label="LinkedIn"
                                className="w-10 h-10 rounded-lg bg-gray-900 flex items-center justify-center hover:text-blue-400 hover:bg-gray-800 transition"
                            >
                                <LinkedinIcon />
                            </Link>
                        </div>
                    </div>

                    {/* Column 2: Features */}
                    <div>
                        <h2 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-5">
                            Features
                        </h2>

                        <ul className="space-y-3 text-sm">
                            <li>
                                <Link href="/" className="hover:text-white transition inline-block py-0.5">
                                    Home
                                </Link>
                            </li>

                            <li>
                                <Link href="/packages" prefetch={false} className="hover:text-white transition inline-block py-0.5">
                                    Service Packages
                                </Link>
                            </li>

                            <li>
                                <a href="#services" className="hover:text-white transition inline-block py-0.5">
                                    Our Services
                                </a>
                            </li>

                            <li>
                                <a href="#" className="hover:text-white transition inline-block py-0.5">
                                    Contact Us
                                </a>
                            </li>

                            <li>
                                <a href="#" className="hover:text-white transition inline-block py-0.5">
                                    Privacy Policy
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Column 3: Location */}
                    <div className="sm:col-span-2 md:col-span-1">
                        <h2 className="text-lg sm:text-xl font-bold text-white mb-4 sm:mb-5">
                            Contact & Location
                        </h2>

                        <ul className="space-y-4 text-sm">

                            <li className="flex items-start gap-3">
                                <MapPin size={20} className="text-blue-400 shrink-0 mt-0.5" />
                                <span className="break-words">{settings?.address || "Surkhet, Nepal"}</span>
                            </li>

                            <li className="flex items-start gap-3">
                                <Mail size={20} className="text-blue-400 shrink-0 mt-0.5" />
                                <div className="flex flex-col gap-1 min-w-0">
                                    <a
                                        href="mailto:laxmiautomachine@gmail.com?subject=Service%20Inquiry&body=Hello%20Laxmi%20Auto%20Machine%2C%0A%0A"
                                        className="hover:text-white break-all"
                                    >
                                        laxmiautomachine@gmail.com
                                    </a>
                                    <a
                                        href="https://mail.google.com/mail/?view=cm&fs=1&to=laxmiautomachine@gmail.com&su=Service%20Inquiry&body=Hello%20Laxmi%20Auto%20Machine%2C%0A%0A"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-blue-400 hover:text-blue-300 hover:underline w-fit"
                                    >
                                        Compose in Gmail →
                                    </a>
                                </div>
                            </li>

                            <li className="flex items-center gap-3 flex-wrap">
                                <Phone size={20} className="text-blue-400 shrink-0" />
                                {settings?.whatsappNumber ? (
                                    <a
                                        href={`tel:${settings.whatsappNumber.replace(/\s+/g, "")}`}
                                        className="hover:text-white break-all"
                                    >
                                        {settings.whatsappNumber}
                                    </a>
                                ) : (
                                    <span>+977-XXXXXXXXXX</span>
                                )}
                            </li>

                        </ul>
                    </div>

                </div>

                {/* Bottom Copyright */}
                <div className="border-t border-gray-800 mt-10 pt-6 text-center">
                    <p className="text-sm text-gray-500">
                        © {new Date().getFullYear()} {settings?.businessName || "AutoTech & Security Solutions"}. All rights reserved.
                    </p>
                </div>

            </div>
        </footer>
    );
}
