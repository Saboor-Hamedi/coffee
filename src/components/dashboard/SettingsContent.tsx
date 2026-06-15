"use client";

import { useEffect, useState, useRef } from "react";
import { supabase } from "@/lib/supabase";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { AdminNavbar } from "@/components/dashboard/AdminNavbar";
import { FaUser, FaLock, FaCamera, FaEnvelope, FaSave, FaStore, FaWhatsapp, FaKey } from "react-icons/fa";

interface UserProfile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  avatar_url: string | null;
  role: string;
}

export function SettingsContent() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"profile" | "security" | "store" | "api">("profile");
  
  // Profile Form State
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [profileMessage, setProfileMessage] = useState({ text: "", type: "" });
  
  // Password Form State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState({ text: "", type: "" });

  // Store Settings State
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [savingStore, setSavingStore] = useState(false);
  const [storeMessage, setStoreMessage] = useState({ text: "", type: "" });

  // API Keys State
  const [midtransClientKey, setMidtransClientKey] = useState("");
  const [midtransServerKey, setMidtransServerKey] = useState("");
  const [savingApi, setSavingApi] = useState(false);
  const [apiMessage, setApiMessage] = useState({ text: "", type: "" });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function loadData() {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user) return;
      
      setEmail(session.user.email || "");
      
      const { data } = await supabase
        .from("user_profiles")
        .select("*")
        .eq("id", session.user.id)
        .single();
        
      if (data) {
        setProfile(data);
        
        let fName = data.first_name || "";
        let lName = data.last_name || "";
        
        if (!fName && data.full_name) {
          const parts = data.full_name.split(' ');
          fName = parts[0] || "";
          lName = parts.slice(1).join(' ') || "";
        }
        
        setFirstName(fName);
        setLastName(lName);
        setAvatarUrl(data.avatar_url || "");
      }
      
      const { data: storeData } = await supabase
        .from("store_settings")
        .select("*")
        .eq("id", 1)
        .single();
        
      if (storeData) {
        setWhatsappNumber(storeData.whatsapp_number || "");
        setMidtransClientKey(storeData.midtrans_client_key || "");
      }
      
      const { data: apiData } = await supabase
        .from("api_keys")
        .select("*")
        .eq("id", 1)
        .single();
        
      if (apiData) {
        setMidtransServerKey(apiData.midtrans_server_key || "");
      }
      
      setLoading(false);
    }
    loadData();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      } else if (window.innerWidth < 768) {
        setIsSidebarOpen(false);
      }
    };

    handleResize(); // Initial check
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSavingProfile(true);
    setProfileMessage({ text: "", type: "" });

    const { error } = await supabase
      .from("user_profiles")
      .update({
        first_name: firstName,
        last_name: lastName,
        avatar_url: avatarUrl,
      })
      .eq("id", profile.id);

    if (error) {
      setProfileMessage({ text: "Failed to update profile: " + error.message, type: "error" });
    } else {
      setProfileMessage({ text: "Profile updated successfully!", type: "success" });
      window.dispatchEvent(new Event('profileUpdated'));
      setTimeout(() => setProfileMessage({ text: "", type: "" }), 3000);
    }
    setSavingProfile(false);
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage({ text: "", type: "" });

    if (!currentPassword) {
      setPasswordMessage({ text: "Please enter your current password.", type: "error" });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({ text: "Passwords do not match.", type: "error" });
      return;
    }
    if (newPassword.length < 6) {
      setPasswordMessage({ text: "Password must be at least 6 characters.", type: "error" });
      return;
    }

    setSavingPassword(true);

    // Verify current password first
    const { error: verifyError } = await supabase.auth.signInWithPassword({
      email,
      password: currentPassword
    });

    if (verifyError) {
      setPasswordMessage({ text: "Current password is incorrect.", type: "error" });
      setSavingPassword(false);
      return;
    }

    const { error } = await supabase.auth.updateUser({
      password: newPassword
    });

    if (error) {
      setPasswordMessage({ text: "Failed to change password: " + error.message, type: "error" });
    } else {
      setPasswordMessage({ text: "Password changed successfully!", type: "success" });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordMessage({ text: "", type: "" }), 3000);
    }
    setSavingPassword(false);
  };

  const handleStoreSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingStore(true);
    setStoreMessage({ text: "", type: "" });

    const { error } = await supabase
      .from("store_settings")
      .upsert({ id: 1, whatsapp_number: whatsappNumber, midtrans_client_key: midtransClientKey });

    if (error) {
      setStoreMessage({ text: "Failed to update store settings: " + error.message, type: "error" });
    } else {
      setStoreMessage({ text: "Store settings updated successfully!", type: "success" });
      setTimeout(() => setStoreMessage({ text: "", type: "" }), 3000);
    }
    setSavingStore(false);
  };

  const handleApiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingApi(true);
    setApiMessage({ text: "", type: "" });

    // Save client key to store_settings
    const { error: storeError } = await supabase
      .from("store_settings")
      .upsert({ id: 1, whatsapp_number: whatsappNumber, midtrans_client_key: midtransClientKey });

    // Save server key to api_keys
    const { error: apiError } = await supabase
      .from("api_keys")
      .upsert({ id: 1, midtrans_server_key: midtransServerKey });

    if (storeError || apiError) {
      setApiMessage({ text: "Failed to update API keys.", type: "error" });
    } else {
      setApiMessage({ text: "API keys updated successfully!", type: "success" });
      setTimeout(() => setApiMessage({ text: "", type: "" }), 3000);
    }
    setSavingApi(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile) return;

    setSavingProfile(true);
    setProfileMessage({ text: "Uploading image...", type: "info" });

    const fileExt = file.name.split('.').pop();
    const fileName = `${profile.id}-${Math.random()}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload(fileName, file);

    if (uploadError) {
      setProfileMessage({ text: "Upload failed: " + uploadError.message, type: "error" });
      setSavingProfile(false);
      return;
    }

    const { data: { publicUrl } } = supabase.storage.from('avatars').getPublicUrl(fileName);
    setAvatarUrl(publicUrl);
    setProfileMessage({ text: "Image uploaded! Don't forget to save changes.", type: "success" });
    setSavingProfile(false);
    window.dispatchEvent(new Event('profileUpdated'));
  };

  if (loading) {
    return <div className="min-h-screen bg-[#fdfbfb] flex items-center justify-center font-bold text-[#8c6b5d]">Loading Settings...</div>;
  }

  const userRole = profile ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1) : "User";

  return (
    <div className="min-h-screen bg-[#fdfbfb] flex selection:bg-[#5a3f31] selection:text-white">
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      
      <div className={`flex-1 flex flex-col h-screen overflow-hidden transition-all duration-300 ease-in-out ${isSidebarOpen ? "lg:ml-64" : "ml-0"}`}>
        <AdminNavbar role={userRole} onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} />
        
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-5xl mx-auto space-y-6">
            <div>
              <h2 className="text-2xl font-bold text-[#3d261d]">Settings</h2>
              <p className="text-[#8c6b5d] text-sm mt-1">Manage your account preferences and security.</p>
            </div>

            <div className="flex flex-col lg:flex-row gap-6 items-start">
              {/* Sidebar Tabs */}
              <div className="w-full lg:w-64 shrink-0 flex flex-col space-y-1 bg-white p-2 rounded-2xl shadow-sm border border-black/5">
                <button
                  onClick={() => setActiveTab("profile")}
                  className={`w-full text-left px-4 py-3 text-sm font-bold rounded-xl flex items-center gap-3 transition-colors ${
                    activeTab === "profile" ? "bg-[#5a3f31] text-white" : "text-gray-500 hover:text-[#3d261d] hover:bg-gray-50"
                  }`}
                >
                  <FaUser /> Profile Details
                </button>
                <button
                  onClick={() => setActiveTab("security")}
                  className={`w-full text-left px-4 py-3 text-sm font-bold rounded-xl flex items-center gap-3 transition-colors ${
                    activeTab === "security" ? "bg-[#5a3f31] text-white" : "text-gray-500 hover:text-[#3d261d] hover:bg-gray-50"
                  }`}
                >
                  <FaLock /> Security
                </button>
                {(userRole === 'Admin' || userRole === 'Manager') && (
                  <>
                    <button
                      onClick={() => setActiveTab("store")}
                      className={`w-full text-left px-4 py-3 text-sm font-bold rounded-xl flex items-center gap-3 transition-colors ${
                        activeTab === "store" ? "bg-[#5a3f31] text-white" : "text-gray-500 hover:text-[#3d261d] hover:bg-gray-50"
                      }`}
                    >
                      <FaStore /> Store Settings
                    </button>
                    <button
                      onClick={() => setActiveTab("api")}
                      className={`w-full text-left px-4 py-3 text-sm font-bold rounded-xl flex items-center gap-3 transition-colors ${
                        activeTab === "api" ? "bg-[#5a3f31] text-white" : "text-gray-500 hover:text-[#3d261d] hover:bg-gray-50"
                      }`}
                    >
                      <FaKey /> API Keys
                    </button>
                  </>
                )}
              </div>

              {/* Main Content Area */}
              <div className="flex-1 w-full bg-white rounded-2xl shadow-sm border border-black/5 p-4 sm:p-6 md:p-8">
              {activeTab === "profile" && (
                <form onSubmit={handleProfileSubmit} className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  
                  {/* Profile Picture Section */}
                  <div>
                    <h3 className="text-sm font-bold text-[#3d261d] mb-4">Profile Picture</h3>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
                      <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gray-100 border-2 border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
                        {avatarUrl ? (
                          <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                        ) : (
                          <FaUser className="text-gray-300 text-3xl" />
                        )}
                      </div>
                      <div className="space-y-2">
                        <input
                          type="file"
                          accept="image/*"
                          ref={fileInputRef}
                          className="hidden"
                          onChange={handleImageUpload}
                        />
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          disabled={savingProfile}
                          className="w-full sm:w-auto px-4 py-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-[#3d261d] rounded-lg text-sm font-bold transition-colors flex items-center justify-center gap-2"
                        >
                          <FaCamera /> Change Picture
                        </button>
                        <p className="text-xs text-gray-500 text-center sm:text-left">JPG, PNG or GIF. Max size of 2MB.</p>
                      </div>
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  {/* Personal Info Section */}
                  <div>
                    <h3 className="text-sm font-bold text-[#3d261d] mb-4">Personal Information</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#8c6b5d] uppercase tracking-wider">First Name</label>
                        <input
                          type="text"
                          value={firstName}
                          onChange={(e) => setFirstName(e.target.value)}
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all"
                          placeholder="John"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#8c6b5d] uppercase tracking-wider">Last Name</label>
                        <input
                          type="text"
                          value={lastName}
                          onChange={(e) => setLastName(e.target.value)}
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all"
                          placeholder="Doe"
                        />
                      </div>
                      <div className="sm:col-span-2 space-y-1.5">
                        <label className="text-xs font-bold text-[#8c6b5d] uppercase tracking-wider flex items-center gap-1.5">
                          <FaEnvelope /> Email Address
                        </label>
                        <input
                          type="email"
                          value={email}
                          disabled
                          className="w-full px-3 py-2.5 bg-gray-100 border border-gray-200 rounded-xl text-sm font-medium text-gray-500 cursor-not-allowed"
                        />
                        <p className="text-xs text-gray-400">Email cannot be changed.</p>
                      </div>
                    </div>
                  </div>

                  {profileMessage.text && (
                    <div className={`p-3 rounded-lg text-sm font-medium ${profileMessage.type === 'success' ? 'bg-green-50 text-green-700' : profileMessage.type === 'info' ? 'bg-blue-50 text-blue-700' : 'bg-red-50 text-red-700'}`}>
                      {profileMessage.text}
                    </div>
                  )}

                  <div className="flex justify-end pt-2">
                    <button
                      type="submit"
                      disabled={savingProfile}
                      className="w-full sm:w-auto px-6 py-2.5 bg-[#5a3f31] hover:bg-[#3d261d] text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shadow-[#5a3f31]/20"
                    >
                      {savingProfile ? "Saving..." : <><FaSave /> Save Changes</>}
                    </button>
                  </div>
                </form>
              )}

              {activeTab === "security" && (
                <form onSubmit={handlePasswordSubmit} className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div>
                    <h3 className="text-sm font-bold text-[#3d261d] mb-4">Change Password</h3>
                    <div className="space-y-4 max-w-md">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#8c6b5d] uppercase tracking-wider">Current Password</label>
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all"
                          placeholder="••••••••"
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#8c6b5d] uppercase tracking-wider">New Password</label>
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all"
                          placeholder="••••••••"
                          required
                          minLength={6}
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#8c6b5d] uppercase tracking-wider">Confirm New Password</label>
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all"
                          placeholder="••••••••"
                          required
                          minLength={6}
                        />
                      </div>
                    </div>
                  </div>

                  {passwordMessage.text && (
                    <div className={`max-w-md p-3 rounded-lg text-sm font-medium ${passwordMessage.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                      {passwordMessage.text}
                    </div>
                  )}

                  <div className="flex justify-start pt-2">
                    <button
                      type="submit"
                      disabled={savingPassword}
                      className="w-full sm:w-auto px-6 py-2.5 bg-[#5a3f31] hover:bg-[#3d261d] text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shadow-[#5a3f31]/20"
                    >
                      {savingPassword ? "Updating..." : "Update Password"}
                    </button>
                  </div>
                </form>
              )}

              {activeTab === "store" && (userRole === 'Admin' || userRole === 'Manager') && (
                <form onSubmit={handleStoreSubmit} className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div>
                    <h3 className="text-sm font-bold text-[#3d261d] mb-4">Store Configurations</h3>
                    <div className="space-y-4 max-w-md">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#8c6b5d] uppercase tracking-wider flex items-center gap-1.5">
                          <FaWhatsapp className="text-[#25D366]" /> WhatsApp Number
                        </label>
                        <input
                          type="text"
                          value={whatsappNumber}
                          onChange={(e) => setWhatsappNumber(e.target.value)}
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all"
                          placeholder="e.g. 62895365910015"
                          required
                        />
                        <p className="text-xs text-gray-500">Include country code without '+' (e.g., 62 for Indonesia).</p>
                      </div>
                    </div>
                  </div>

                  {storeMessage.text && (
                    <div className={`max-w-md p-3 rounded-lg text-sm font-medium ${storeMessage.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                      {storeMessage.text}
                    </div>
                  )}

                  <div className="flex justify-start pt-2">
                    <button
                      type="submit"
                      disabled={savingStore}
                      className="w-full sm:w-auto px-6 py-2.5 bg-[#5a3f31] hover:bg-[#3d261d] text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shadow-[#5a3f31]/20"
                    >
                      {savingStore ? "Saving..." : <><FaSave /> Save Settings</>}
                    </button>
                  </div>
                </form>
              )}
              {activeTab === "api" && (userRole === 'Admin' || userRole === 'Manager') && (
                <form onSubmit={handleApiSubmit} className="space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-300">
                  <div>
                    <h3 className="text-sm font-bold text-[#3d261d] mb-4">Midtrans API Keys</h3>
                    <p className="text-xs text-gray-500 mb-6">Configure your payment gateway keys here instead of in the .env.local file. Your Server Key is securely stored and inaccessible to the public.</p>
                    
                    <div className="space-y-4 max-w-md">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#8c6b5d] uppercase tracking-wider flex items-center gap-1.5">
                          <FaKey /> Client Key
                        </label>
                        <input
                          type="text"
                          value={midtransClientKey}
                          onChange={(e) => setMidtransClientKey(e.target.value)}
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all"
                          placeholder="SB-Mid-client-XXXXX"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-[#8c6b5d] uppercase tracking-wider flex items-center gap-1.5">
                          <FaLock className="text-red-500" /> Server Key
                        </label>
                        <input
                          type="password"
                          value={midtransServerKey}
                          onChange={(e) => setMidtransServerKey(e.target.value)}
                          className="w-full px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#5a3f31]/20 focus:border-[#5a3f31] transition-all"
                          placeholder="SB-Mid-server-XXXXX"
                        />
                      </div>
                    </div>
                  </div>

                  {apiMessage.text && (
                    <div className={`max-w-md p-3 rounded-lg text-sm font-medium ${apiMessage.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                      {apiMessage.text}
                    </div>
                  )}

                  <div className="flex justify-start pt-2">
                    <button
                      type="submit"
                      disabled={savingApi}
                      className="w-full sm:w-auto px-6 py-2.5 bg-[#5a3f31] hover:bg-[#3d261d] text-white rounded-xl font-bold text-sm transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shadow-[#5a3f31]/20"
                    >
                      {savingApi ? "Saving..." : <><FaSave /> Save Keys</>}
                    </button>
                  </div>
                </form>
              )}
            </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
