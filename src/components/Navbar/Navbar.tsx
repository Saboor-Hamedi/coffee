"use client";

import { useState, useEffect, useRef } from "react";
import { FaSearch, FaShoppingCart, FaBars, FaTimes } from "react-icons/fa";
import { SiCoffeescript } from "react-icons/si";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { CartDrawer } from "@/components/CartDrawer/CartDrawer";
import { useCart } from "@/context/CartContext";
import { supabase } from "@/lib/supabase";
import { FaUserCircle } from "react-icons/fa";

export function Navbar() {
  const navLinks = [
    { name: "Home", href: "/#home", section: "home" },
    { name: "Menu", href: "/#menu", section: "menu" },
    { name: "Blog", href: "/#blog", section: "blog" },
    { name: "Contact", href: "/#contact", section: "contact" },
  ];

  const [activeSection, setActiveSection] = useState("home");
  const isClickScrolling = useRef(false);
  const clickScrollTimeout = useRef<NodeJS.Timeout | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isCartOpen, setIsCartOpen, cartCount } = useCart();
  const [user, setUser] = useState<any>(null);
  const [role, setRole] = useState<string>("customer");
  const [userName, setUserName] = useState<string>("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const fetchSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);
      if (session?.user) {
        const { data } = await supabase.from('user_profiles').select('role').eq('id', session.user.id).single();
        if (data) setRole(data.role);
      }
      setAuthLoaded(true);
    };

    fetchSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user || null);
      if (session?.user) {
        const { data } = await supabase.from('user_profiles').select('role').eq('id', session.user.id).single();
        if (data) setRole(data.role);
      } else {
        setRole("customer");
      }
      setAuthLoaded(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (pathname !== "/") {
      setActiveSection("");
      return;
    }
    const handleScroll = () => {
      if (isClickScrolling.current) return;

      const sections = navLinks.map(link => link.section);
      
      // Get all elements and their offsetTops
      const sectionElements = sections
        .map(section => {
          const el = document.getElementById(section);
          return { section, offsetTop: el ? el.offsetTop : 0 };
        })
        .filter(item => item.offsetTop > 0 || item.section === 'home') // home might be 0
        .sort((a, b) => a.offsetTop - b.offsetTop);

      let current = "";
      for (const item of sectionElements) {
        if (window.scrollY >= item.offsetTop - 150) {
          current = item.section;
        }
      }

      if (current) {
        setActiveSection(prev => prev !== current ? current : prev);
      } else if (window.scrollY < 100) {
        setActiveSection(prev => prev !== "home" ? "home" : prev);
      }
    };
    window.addEventListener("scroll", handleScroll);
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, [pathname]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, link: typeof navLinks[0]) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (pathname !== "/") {
      router.push(link.href);
      return;
    }
    const element = document.getElementById(link.section);
    if (element) {
      const offset = 90;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth"
      });
      setActiveSection(link.section);
      
      // Prevent scroll event from changing the active section while we are smooth scrolling
      isClickScrolling.current = true;
      if (clickScrollTimeout.current) clearTimeout(clickScrollTimeout.current);
      clickScrollTimeout.current = setTimeout(() => {
        isClickScrolling.current = false;
      }, 1000); // 1000ms should be enough to cover the smooth scroll duration

      window.history.pushState(null, "", link.href);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  if (pathname.startsWith('/checkout')) {
    return null;
  }

  return (
    <>
      <div className="fixed top-0 left-0 w-full px-3 sm:px-4 pt-3 z-50 transition-all duration-300">
        <div className="max-w-7xl mx-auto bg-[#fdfbfb]/95 backdrop-blur-md rounded-full px-5 sm:px-6 py-3 flex items-center justify-between shadow-sm border border-black/5 relative">
          
          {/* Logo */}
          <a href="/#home" onClick={(e) => handleNavClick(e, navLinks[0])} className="flex items-center gap-1.5 text-[#684120] cursor-pointer shrink-0">
            <SiCoffeescript className="text-2xl sm:text-[28px]" />
            <span className="text-lg sm:text-xl font-semibold tracking-wide whitespace-nowrap">C minor</span>
          </a>

          {/* Desktop Links */}
          <div className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleNavClick(e, link)}
                className={`text-[14px] font-medium transition-colors ${
                  activeSection === link.section
                    ? "text-[#684120] border-b-2 border-[#684120] pb-1"
                    : "text-[#9a8578] hover:text-[#684120]"
                }`}
              >
                {link.name}
              </a>
            ))}
          </div>

          {/* Right Section Desktop */}
          <div className="hidden md:flex items-center gap-5 shrink-0">
            <button className="text-[#684120] hover:scale-110 transition-transform">
              <FaSearch size={16} />
            </button>
            <button onClick={() => setIsCartOpen(true)} className="text-[#684120] hover:scale-110 transition-transform relative">
              <FaShoppingCart size={16} />
              {cartCount > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            {!authLoaded ? (
              <div className="w-[84px] h-9"></div>
            ) : user ? (
              <div className="flex items-center gap-3">
                  <Link href="/dashboard" className="text-[14px] font-bold text-[#684120] hover:underline whitespace-nowrap">
                    Dashboard
                  </Link>
                <button onClick={handleSignOut} className="bg-red-50 text-red-600 px-4 py-1.5 rounded-full text-[13px] font-bold hover:bg-red-100 transition-colors whitespace-nowrap">
                  Sign out
                </button>
              </div>
            ) : (
              <Link href="/login" className="bg-[#684120] text-white px-5 py-2 rounded-full text-[14px] font-medium hover:bg-[#4a2e15] transition-colors whitespace-nowrap">
                Sign in
              </Link>
            )}
          </div>

          {/* Mobile Toggle (Hamburger Only) */}
          <div className="flex md:hidden items-center shrink-0">
            <button 
              className="text-[#684120] p-1.5"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
            </button>
          </div>
          
          {/* Mobile Menu Dropdown */}
          {mobileMenuOpen && (
            <div className="absolute top-[110%] left-0 w-full bg-[#fdfbfb] shadow-xl rounded-3xl p-5 flex flex-col gap-4 border border-black/5 md:hidden">
              <div className="flex flex-col gap-2 border-b border-black/5 pb-4">
                {navLinks.map((link) => (
                  <a
                    key={link.name}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link)}
                    className={`text-[16px] font-medium p-3 rounded-xl transition-colors ${
                      activeSection === link.section
                        ? "bg-[#684120]/10 text-[#684120]"
                        : "text-[#9a8578] hover:bg-gray-50"
                    }`}
                  >
                    {link.name}
                  </a>
                ))}
              </div>
              <div className="flex items-center justify-between pt-2 px-2">
                <div className="flex items-center gap-6">
                  <button className="text-[#684120]">
                    <FaSearch size={20} />
                  </button>
                  <button onClick={() => { setIsCartOpen(true); setMobileMenuOpen(false); }} className="text-[#684120] relative">
                    <FaShoppingCart size={20} />
                    {cartCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </div>
                {!authLoaded ? (
                  <div className="w-[84px] h-[42px]"></div>
                ) : user ? (
                  <div className="flex items-center gap-3">
                      <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="text-[14px] font-bold text-[#684120]">
                        Dashboard
                      </Link>
                    <button onClick={() => { handleSignOut(); setMobileMenuOpen(false); }} className="bg-red-50 text-red-600 px-5 py-2 rounded-full text-[14px] font-bold hover:bg-red-100 transition-colors">
                      Sign out
                    </button>
                  </div>
                ) : (
                  <Link 
                    href="/login" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="bg-[#684120] text-white px-6 py-2.5 rounded-full text-[15px] font-medium hover:bg-[#4a2e15] transition-colors"
                  >
                    Sign in
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <CartDrawer isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}
