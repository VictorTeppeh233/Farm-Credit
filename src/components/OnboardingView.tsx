import React, { useState } from 'react';
import { Profile } from '../types';
import { User, CreditCard, Building2, Sprout, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';

interface OnboardingViewProps {
  onRegisterFarmer: (newProfile: Profile) => void;
  isOffline: boolean;
}

const REGIONS = [
  'Ashanti',
  'Bono',
  'Bono East',
  'Ahafo',
  'Central',
  'Eastern',
  'Greater Accra',
  'Northern',
  'Savannah',
  'North East',
  'Upper East',
  'Upper West',
  'Volta',
  'Oti',
  'Western',
  'Western North',
];

const CROPS = ['Cocoa', 'Maize', 'Rice', 'Cassava', 'Yam', 'Sorghum'];

export default function OnboardingView({ onRegisterFarmer, isOffline }: OnboardingViewProps) {
  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [ghanaCard, setGhanaCard] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [region, setRegion] = useState('');
  const [cropType, setCropType] = useState('');
  
  // Validation errors
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [isSuccess, setIsSuccess] = useState(false);
  const [registeredProfile, setRegisteredProfile] = useState<Profile | null>(null);

  // Validate Step 1
  const validateStep1 = () => {
    const newErrors: { [key: string]: string } = {};
    if (!fullName.trim()) {
      newErrors.fullName = 'Full legal name is required';
    } else if (fullName.trim().split(' ').length < 2) {
      newErrors.fullName = 'Please enter your full first and last name';
    }

    const cardRegex = /^GHA-\d{9}-\d{1}$/;
    if (!ghanaCard.trim()) {
      newErrors.ghanaCard = 'Ghana Card ID is required (format: GHA-XXXXXXXXX-X)';
    } else if (!cardRegex.test(ghanaCard)) {
      newErrors.ghanaCard = 'Invalid Ghana Card token format. Must be GHA-XXXXXXXXX-X (e.g. GHA-123456789-0)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate Step 2
  const validateStep2 = () => {
    const newErrors: { [key: string]: string } = {};
    const ghPhoneRegex = /^(024|025|054|055|059|020|050|026|053|027|057)\d{7}$/;
    
    if (!phoneNumber) {
      newErrors.phoneNumber = 'Mobile Money (MoMo) number is required';
    } else if (!ghPhoneRegex.test(phoneNumber.replace(/\s+/g, ''))) {
      newErrors.phoneNumber = 'Enter a valid Ghanian mobile money phone number (e.g., 0244123456)';
    }

    if (!region) {
      newErrors.region = 'Please select your cultivation region';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate Step 3
  const validateStep3 = () => {
    const newErrors: { [key: string]: string } = {};
    if (!cropType) {
      newErrors.cropType = 'Please select your primary agricultural crop';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (step === 1) {
      if (validateStep1()) setStep(2);
    } else if (step === 2) {
      if (validateStep2()) setStep(3);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep3()) return;

    const newProfile: Profile = {
      id: `farmer-${Date.now()}`,
      full_name: fullName.trim(),
      ghana_card_number: ghanaCard.toUpperCase(),
      phone_number: phoneNumber.replace(/\s+/g, ''),
      region,
      crop_type: cropType,
      created_at: new Date().toISOString(),
    };

    onRegisterFarmer(newProfile);
    setRegisteredProfile(newProfile);
    setIsSuccess(true);
  };

  const resetForm = () => {
    setFullName('');
    setGhanaCard('');
    setPhoneNumber('');
    setRegion('');
    setCropType('');
    setStep(1);
    setIsSuccess(false);
    setRegisteredProfile(null);
  };

  return (
    <div className="max-w-xl mx-auto" id="onboarding-root">
      {/* Container Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-stone-100 overflow-hidden">
        {/* Step Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-emerald-700 py-6 px-6 sm:px-8 text-white relative">
          <div className="absolute right-4 top-4 bg-emerald-900/30 text-emerald-200 text-xs px-2.5 py-1 rounded-full font-medium">
            {isOffline ? 'Offline Mode Enabled' : 'Verified Cloud Sync'}
          </div>
          <span className="text-emerald-300 text-xs font-semibold uppercase tracking-wider">Farmer Network Onboarding</span>
          <h2 className="text-2xl font-bold font-sans tracking-tight mt-1">Register New Account</h2>
          <p className="text-emerald-100/80 text-xs mt-1.5 leading-relaxed">
            Create an official Agri-Fintech profile. Use legal values matching your bio-documents to ensure bank approval checks successfully clear.
          </p>

          {!isSuccess && (
            <div className="flex items-center gap-1.5 mt-5">
              <div className={`h-1.5 rounded-full transition-all duration-300 ${step >= 1 ? 'w-8 bg-emerald-400' : 'w-3 bg-emerald-600/50'}`}></div>
              <div className={`h-1.5 rounded-full transition-all duration-300 ${step >= 2 ? 'w-8 bg-emerald-400' : 'w-3 bg-emerald-600/50'}`}></div>
              <div className={`h-1.5 rounded-full transition-all duration-300 ${step >= 3 ? 'w-8 bg-emerald-400' : 'w-3 bg-emerald-600/50'}`}></div>
            </div>
          )}
        </div>

        {isSuccess && registeredProfile ? (
          <div className="p-8 text-center animate-fade-in" id="success-screen">
            <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-10 h-10 text-emerald-600" />
            </div>
            <h3 className="text-xl font-bold text-stone-900">Registration Complete</h3>
            <p className="text-sm text-stone-600 mt-2 max-w-sm mx-auto">
              Welcome, <span className="font-semibold text-stone-800">{registeredProfile.full_name}</span>. Your details have been stored securely. You can now log sales transactions and generate your credit passport.
            </p>

            <div className="my-6 p-4 bg-emerald-50/50 rounded-xl border border-emerald-100 text-left max-w-sm mx-auto">
              <h4 className="text-xs font-bold uppercase tracking-wide text-emerald-900 mb-2">Ghanaian Farmer ID Card</h4>
              <div className="text-xs space-y-1.5 text-stone-700">
                <div><span className="text-stone-400 font-medium font-mono">NAME:</span> {registeredProfile.full_name}</div>
                <div><span className="text-stone-400 font-medium font-mono">GHANA CARD:</span> {registeredProfile.ghana_card_number}</div>
                <div><span className="text-stone-400 font-medium font-mono">REGION:</span> {registeredProfile.region}</div>
                <div><span className="text-stone-400 font-medium font-mono">CROP:</span> {registeredProfile.crop_type}</div>
              </div>
            </div>

            <div className="flex flex-col gap-2 max-w-xs mx-auto">
              <button
                id="onboard-again-btn"
                onClick={resetForm}
                className="w-full bg-emerald-800 hover:bg-emerald-900 text-white font-medium py-2 px-4 rounded-xl text-xs transition duration-200 cursor-pointer"
              >
                Register Another Farmer
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-6">
            {/* STEP 1: Personal Credentials */}
            {step === 1 && (
              <div className="space-y-4" id="step-1-fields">
                <div className="flex items-center gap-2 mb-2 pb-2 border-b border-stone-100">
                  <User className="w-4 h-4 text-emerald-700" />
                  <span className="text-sm font-semibold text-stone-800">Step 1: Bio-Data & Legal Verification</span>
                </div>

                <div>
                  <label htmlFor="full_name_input" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                    Full Legal Name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="full_name_input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Samuel Kojo Attah"
                      className={`w-full px-4 py-2.5 bg-stone-50 border ${
                        errors.fullName ? 'border-red-400 focus:ring-red-200' : 'border-stone-200 focus:ring-emerald-200'
                      } rounded-xl text-sm focus:outline-none focus:ring-2 focus:bg-white transition-all`}
                    />
                  </div>
                  {errors.fullName ? (
                    <p className="text-xs text-red-500 mt-1 font-semibold">{errors.fullName}</p>
                  ) : (
                    <p className="text-[11px] text-stone-400 mt-1">Must match the name printed on your Ghana Card exactly.</p>
                  )}
                </div>

                <div>
                  <label htmlFor="ghana_card_input" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                    Ghana Card Number <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      id="ghana_card_input"
                      value={ghanaCard}
                      onChange={(e) => setGhanaCard(e.target.value)}
                      placeholder="e.g. GHA-729482019-3"
                      className={`w-full px-4 py-2.5 bg-stone-50 border ${
                        errors.ghanaCard ? 'border-red-400 focus:ring-red-200' : 'border-stone-300 focus:ring-emerald-200'
                      } rounded-xl text-sm focus:outline-none focus:ring-2 focus:bg-white uppercase tracking-wide transition-all`}
                    />
                    <div className="absolute right-3.5 top-3 text-stone-400">
                      <CreditCard className="w-4 h-4" />
                    </div>
                  </div>
                  {errors.ghanaCard ? (
                    <p className="text-xs text-red-500 mt-1 font-semibold">{errors.ghanaCard}</p>
                  ) : (
                    <p className="text-[11px] text-stone-400 mt-1">
                      Required pattern: <code className="bg-stone-100 px-1 py-0.5 rounded font-mono text-[10px]">GHA-XXXXXXXXX-X</code>
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* STEP 2: Phone & Location Selection */}
            {step === 2 && (
              <div className="space-y-4" id="step-2-fields">
                <div className="flex items-center gap-2 mb-2 pb-2 border-b border-stone-100">
                  <Building2 className="w-4 h-4 text-emerald-700" />
                  <span className="text-sm font-semibold text-stone-800">Step 2: Region & Wallet Access</span>
                </div>

                <div>
                  <label htmlFor="phone_number_input" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                    Mobile Money Phone Number <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="tel"
                    id="phone_number_input"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="e.g. 0244123456"
                    className={`w-full px-4 py-2.5 bg-stone-50 border ${
                      errors.phoneNumber ? 'border-red-400" focus:ring-red-200' : 'border-stone-300 focus:ring-emerald-200'
                    } rounded-xl text-sm focus:outline-none focus:ring-2 focus:bg-white transition-all`}
                  />
                  {errors.phoneNumber ? (
                    <p className="text-xs text-red-500 mt-1 font-semibold">{errors.phoneNumber}</p>
                  ) : (
                    <p className="text-[11px] text-stone-400 mt-1">Ghanaian MTN, Vodafone (Telecel), or AirtelTigo MoMo wallet.</p>
                  )}
                </div>

                <div>
                  <label htmlFor="region_input" className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-1.5">
                    Agriculture District/Region <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="region_input"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className={`w-full px-4 py-2.5 bg-stone-50 border ${
                      errors.region ? 'border-red-400 focus:ring-red-200' : 'border-stone-300 focus:ring-emerald-200'
                    } rounded-xl text-sm focus:outline-none focus:ring-2 focus:bg-white transition-all`}
                  >
                    <option value="">-- Choose Agricultural Region --</option>
                    {REGIONS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  {errors.region && (
                    <p className="text-xs text-red-500 mt-1 font-semibold">{errors.region}</p>
                  )}
                </div>
              </div>
            )}

            {/* STEP 3: Crop Specialization */}
            {step === 3 && (
              <div className="space-y-4" id="step-3-fields">
                <div className="flex items-center gap-2 mb-2 pb-2 border-b border-stone-100">
                  <Sprout className="w-4 h-4 text-emerald-700" />
                  <span className="text-sm font-semibold text-stone-800">Step 3: Enterprise Crop Specialization</span>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 uppercase tracking-wider mb-3">
                    Primary Cash Crop Cultivated <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    {CROPS.map((crop) => (
                      <div
                        key={crop}
                        onClick={() => setCropType(crop)}
                        className={`p-3.5 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                          cropType === crop
                            ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 font-semibold'
                            : 'border-stone-200 hover:border-stone-300 bg-stone-50/30'
                        }`}
                      >
                        <span className="text-xs sm:text-sm">{crop}</span>
                        {cropType === crop && (
                          <div className="w-2.5 h-2.5 rounded-full bg-emerald-600"></div>
                        )}
                      </div>
                    ))}
                  </div>
                  {errors.cropType && (
                    <p className="text-xs text-red-500 mt-2 font-semibold text-center">{errors.cropType}</p>
                  )}
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-stone-100">
              {step > 1 ? (
                <button
                  type="button"
                  id="prev-step-btn"
                  onClick={handleBack}
                  className="flex items-center gap-1.5 px-4 py-2 fill-none rounded-xl text-stone-600 hover:text-stone-800 text-xs font-semibold cursor-pointer border border-stone-200 hover:bg-stone-50"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Back
                </button>
              ) : (
                <div />
              )}

              {step < 3 ? (
                <button
                  type="button"
                  id="next-step-btn"
                  onClick={handleNext}
                  className="bg-emerald-800 hover:bg-emerald-900 text-white flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer shadow-sm ml-auto"
                >
                  Continue
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="submit"
                  id="submit-register-btn"
                  className="bg-emerald-800 hover:bg-emerald-900 text-white font-semibold flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs cursor-pointer shadow-sm ml-auto"
                >
                  Save Account
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
