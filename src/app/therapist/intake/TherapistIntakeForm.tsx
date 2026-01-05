"use client";
import { useState, ChangeEvent, useEffect, useRef } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";
import { Select, useToast } from "@/components/ui";
import Stepper from "@/components/Stepper";

import Image from "next/image";
import {
  MultiSelect,
  Input,
  CheckboxGroup,
  CheckboxSection,
} from "@/components/ui";

const initialForm = {
  // Step 1: Personal & Contact Info
  full_name: "",
  email: "",
  email_summaries: "",
  practice_name: "",
  time_zone: "",

  // Step 2: Credentials & Licensing
  is_licensed: "",
  license_type: "",
  license_states: [] as string[],
  license_number: "",
  show_credentials_publicly: "",
  license_file_url: "",

  // Step 3: Practice Focus & Customization
  focus_areas: [] as string[],
  orientation: [] as string[],
  reflection_style: [] as string[],
  preferred_tone: [] as string[],
  primary_focus: [] as string[],
  custom_prompt: "",
  additional_notes: "",

  // Step 4: Consent & Acknowledgement
  acknowledged: false,
  client_match_code: "",
};

const timeZones = [
  "Eastern Time (EST)",
  "Central Time (CST)",
  "Mountain Time (MST)",
  "Pacific Time (PST)",
  "Greenwich Mean Time (GMT)",
  "Central European Time (CET)",
];

const licenseTypes = [
  "Licensed Professional Counselor (LPC)",
  "Licensed Marriage and Family Therapist (LMFT)",
  "Licensed Clinical Social Worker (LCSW)",
  "Licensed Psychologist (PhD / PsyD)",
  "School Counselor / Academic Advisor",
  "Certified Coach (ICF or equivalent)",
  "Intern / Associate",
  "Other (please specify)",
];

const usStates = [
  "Alabama", // AL
  "Alaska", // AK
  "Arizona", // AZ
  "Arkansas", // AR
  "California", // CA
  "Colorado", // CO
  "Connecticut", // CT
  "Delaware", // DE
  "Florida", // FL
  "Georgia", // GA
  "Hawaii", // HI
  "Idaho", // ID
  "Illinois", // IL
  "Indiana", // IN
  "Iowa", // IA
  "Kansas", // KS
  "Kentucky", // KY
  "Louisiana", // LA
  "Maine", // ME
  "Maryland", // MD
  "Massachusetts", // MA
  "Michigan", // MI
  "Minnesota", // MN
  "Mississippi", // MS
  "Missouri", // MO
  "Montana", // MT
  "Nebraska", // NE
  "Nevada", // NV
  "New Hampshire", // NH
  "New Jersey", // NJ
  "New Mexico", // NM
  "New York", // NY
  "North Carolina", // NC
  "North Dakota", // ND
  "Ohio", // OH
  "Oklahoma", // OK
  "Oregon", // OR
  "Pennsylvania", // PA
  "Rhode Island", // RI
  "South Carolina", // SC
  "South Dakota", // SD
  "Tennessee", // TN
  "Texas", // TX
  "Utah", // UT
  "Vermont", // VT
  "Virginia", // VA
  "Washington", // WA
  "West Virginia", // WV
  "Wisconsin", // WI
  "Wyoming", // WY
  "Other", // Other
];

const focusAreaOptions = [
  "Anxiety & Depression",
  "Trauma & PTSD",
  "Grief and Loss",
  "Marriage & Family Issues",
  "Parenting Support",
  "Relationship Counseling",
  "LGBTQ+ Support",
  "Substance Use and Addiction",
  "Career Development and Workplace Stress",
  "Chronic Illness and Pain",
  "Life Transitions",
  "Self-Esteem and Confidence",
  "Emotional Regulation",
  "Anger Management",
  "Stress Management",
  "Mindfulness and Mediation",
  "Spiritual Counseling",
  "Identity Exploration",
  "Eating Disorders and Body Image",
  "Attachment & Relational Trauma",
  "Adolescent Counseling",
  "Child Therapy",
  "Elderly and Caregiver Support",
  "Domestic Violence Recovery",
  "Sexual Health & Intimacy",
  "Veterans & Military Families",
  "School Counseling",
  "Life Coaching",
  "Other",
];

const orientationOptions = [
  "Cognitive Behavioral Therapy (CBT)",
  "Dialectical Behavior Therapy (DBT)",
  "Acceptance and Commitment Therapy (ACT)",
  "Mindfulness-Based Cognitive Therapy (MBCT)",
  "Psychodynamic Therapy",
  "Attachment-Based Therapy",
  "Object Relations",
  "Interpersonal Therapy (IPT)",
  "Person-Centered / Rogerian",
  "Gestalt Therapy",
  "Existential Therapy",
  "Emotion-Focused Therapy (EFT)",
  "Family Systems / Bowenian",
  "Narrative Therapy",
  "Structural / Strategic Family Therapy",
  "Multicultural / Culturally Responsive Therapy",
  "Trauma-Informed Therapy",
  "Solution-Focused Brief Therapy (SFBT)",
  "Integrative / Holistic",
  "Coaching-Informed Approach",
  "EMDR (Eye Movement Desensitization and Reprocessing)",
  "Somatic Experiencing (SE)",
  "Sensorimotor Psychotherapy",
  "Internal Family Systems (IFS)",
  "Neuro-Linguistic Programming (NLP)",
  "Hypnotherapy",
  "URI-Coaching/Model BCP-aligned or otherwise",
  "School Counseling / Guidance Counseling",
  "College / Academic Counseling",
  "Student Success Coaching",
  "Other",
];

const reflectionStyles = [
  "Mirror-Echoing client thoughts and feelings without adding interpretation",
  "Interpretive-Offering thoughtful analysis to uncover deeper meaning",
  "Coaching-Focused on goal-setting, action steps and encouragement",
  "Validating-Affirming client experiences and emotions with empathy",
  "Explorative-Encouraging curiosity and further self-exploration",
  "Directive-Offering clear guidance and focused advice when appropriate",
  "Socratic Questioning-Using open-ended questions to foster deeper thinking",
  "Strengths Based-Highlighting client strengths and positive attributes",
  "Narrative-Organizes reflections like a personal story",
  "Creative-Uses metaphor, symbols, or analogies",
];

const toneOptions = [
  "Compassionate-Warm, understanding tone that prioritizes emotional safety and empathy",
  "Motivational-Energetic and Inspiring tone that encourages positive action and forward movement",
  "Neutral-Calm and objective tone that avoids emotional language while providing support",
  "Direct-Straightforward and clear tone that offers honest feedback and practical reflections",
  "Reflective-Thoughtful tone that mirrors the client&apos;s emotions and experiences",
  "Empowering-Builds confidence and autonomy by focusing on client strengths and abilities",
  "Supportive-Reassuring tone offering steady encouragement and a sense of being cared for",
  "Encouraging-Optimistic and uplifting tone that celebrates small wins and progress",
  "Insightful-Offers deep, meaningful perspectives to prompt greater self-awareness",
  "Solution-Focused-Action-oriented tone emphasizing practical solutions and achievable goals",
  "Gentle-Soft, tender tone that is particularly sensitive to vulnerability and emotional wounds",
  "Affirming-Validates the client&apos;s experiences and emotions without judgement",
  "Curious-Open, inquisitive tone that invites exploration without assumptions",
  "Warm-Friendly and welcoming tone that creates a sense of comfort and belonging",
  "Professional-Formal and polished tone that maintains clear boundries while remaining supportive",
  "Creative/Metaphorical-Expressive tone that uses metaphors, Imagery, and symbolism to reflect emotional truth",
];

const primaryFocusOptions = [
  "Anxiety Support-Manage anxious thoughts and build coping strategies.",
  "Self-Compassion Growth-Foster self-kindness and resilience through reflection.",
  "Trauma Processing-Gently explore past experiences and create emotional safety.",
  "Life Goals & Motivation-Clarify goals and strength internal motivation.",
  "Grief & Loss Healing-Process loss and support healing through journaling.",
  "Self-Esteem Building-Reinforce self-worth, strengths and confidence.",
  "Relationship Reflection-Improve communicate and nurture relationships.",
  "Stress Management-Recognize, manage and reduce daily stressors.",
  "Emotional Awareness-Identify,name and understand emotions",
  "Career and Purpose-Explore career goals and life calmness.",
  "Mindfulness Practice-Build present-moment awareness and calmness.",
  "Other-Customize focus based on unique client needs",
];

function TherapistIntakeForm() {
  const [form, setForm] = useState(initialForm);
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [licenseFilePreview, setLicenseFilePreview] = useState<string | null>(
    null
  );
  const [licenseFileType, setLicenseFileType] = useState<string | null>(null);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [stepError, setStepError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [checkingSubmission, setCheckingSubmission] = useState(true);
  const formRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const supabase = createClient();
  const { showToast } = useToast();

  useEffect(() => {
    const checkSubmission = async () => {
      setCheckingSubmission(true);
      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      if (userError || !userData?.user) {
        setCheckingSubmission(false);
        return;
      }
      const user = userData.user;
      const { data } = await supabase
        .from("therapist_intake")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        router.replace("/therapist/dashboard");
        return;
      }
      setCheckingSubmission(false);
    };
    checkSubmission();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        setForm((prev) => ({
          ...prev,
          email: user.email || "",
          full_name:
            user.user_metadata?.full_name || user.user_metadata?.name || "",
        }));
      }
    };
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;

      // Handle focus-dropdown (primary_focus)
      const focusDropdown = document.getElementById("focus-dropdown");
      if (focusDropdown && !focusDropdown.classList.contains("hidden")) {
        if (!focusDropdown.contains(event.target as Node)) {
          const isFocusButtonClick = target.closest(
            'button[onclick*="focus-dropdown"]'
          );
          if (!isFocusButtonClick) {
            focusDropdown.classList.add("hidden");
          }
        }
      }

      // Handle reflection-dropdown (reflection_style)
      const reflectionDropdown = document.getElementById("reflection-dropdown");
      if (
        reflectionDropdown &&
        !reflectionDropdown.classList.contains("hidden")
      ) {
        if (!reflectionDropdown.contains(event.target as Node)) {
          const isReflectionButtonClick = target.closest(
            'button[onclick*="reflection-dropdown"]'
          );
          if (!isReflectionButtonClick) {
            reflectionDropdown.classList.add("hidden");
          }
        }
      }

      // Handle tone-dropdown (preferred_tone)
      const toneDropdown = document.getElementById("tone-dropdown");
      if (toneDropdown && !toneDropdown.classList.contains("hidden")) {
        if (!toneDropdown.contains(event.target as Node)) {
          const isToneButtonClick = target.closest(
            'button[onclick*="tone-dropdown"]'
          );
          if (!isToneButtonClick) {
            toneDropdown.classList.add("hidden");
          }
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target;
    let checked = false;
    if (type === "checkbox" || type === "radio") {
      checked = (e.target as HTMLInputElement).checked;
    }
    if (
      type === "checkbox" &&
      (name === "license_states" ||
        name === "focus_areas" ||
        name === "orientation")
    ) {
      setForm((prev) => ({
        ...prev,
        [name]: checked
          ? [...(prev[name] as string[]), value]
          : (prev[name] as string[]).filter((v) => v !== value),
      }));
    } else if (type === "checkbox") {
      setForm((prev) => ({ ...prev, [name]: checked }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLicenseFile(file);
      setLicenseFileType(file.type);

      // Generate preview for images and PDFs
      if (file.type.startsWith("image/")) {
        setLicenseFilePreview(URL.createObjectURL(file));
      } else if (file.type === "application/pdf") {
        setLicenseFilePreview(URL.createObjectURL(file));
      } else {
        setLicenseFilePreview(null);
      }
    }
  };

  useEffect(() => {
    return () => {
      if (licenseFilePreview) {
        URL.revokeObjectURL(licenseFilePreview);
      }
    };
  }, [licenseFilePreview]);

  const toArray = (v: string[] | string): string[] =>
    Array.isArray(v) ? v : v ? [v] : [];

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isStepValid(currentStep)) {
      const errors = getStepErrors(currentStep);
      setFieldErrors(errors);
      showToast({
        type: "error",
        title: "Error",
        message: "Please fill all required fields before continuing.",
        duration: 6000,
      });
      setStepError("Please fill all required fields before continuing.");
      scrollToFormTop();
      return;
    }
    setLoading(true);
    setError(null);
    setSuccess(null);
    setFieldErrors({});
    if (currentStep === 4 && !form.acknowledged) {
      // setFieldErrors({
      //   acknowledged: "You must acknowledge the terms to continue",
      // });

      setLoading(false);
      return;
    }

    try {
      // 1. Get user
      const { data: userData, error: userError } =
        await supabase.auth.getUser();
      if (userError || !userData?.user) {
        setError("You must be logged in to submit this form.");
        setLoading(false);
        return;
      }
      const user = userData.user;

      // 2. Upload license file if present
      let license_file_url = "";
      if (licenseFile) {
        const { data, error: uploadError } = await supabase.storage
          .from("therapist-licenses")
          .upload(`license-${user.id}-${Date.now()}`, licenseFile, {
            cacheControl: "3600",
            upsert: true,
          });
        if (uploadError) {
          setError("License upload failed: " + uploadError.message);
          setLoading(false);
          return;
        }
        license_file_url = data?.path || "";
      }

      // 3. Prepare payload
      const payload = {
        ...form,
        user_id: user.id,
        email_summaries: form.email_summaries === "yes",
        is_licensed: form.is_licensed === "yes",
        show_credentials_publicly: form.show_credentials_publicly === "yes",
        license_file_url,
        license_states: toArray(form.license_states),
        focus_areas: toArray(form.focus_areas),
        orientation: toArray(form.orientation),
      };

      // 4. Insert into database
      const { error: dbError } = await supabase
        .from("therapist_intake")
        .insert([payload]);

      if (dbError) {
        // Handle RLS or validation errors
        if (
          dbError.code === "42501" ||
          dbError.message?.includes("row-level security")
        ) {
          setError(
            "You do not have permission to submit this form. Please contact support."
          );
        } else if (dbError.code === "23505") {
          setError("You have already submitted this form.");
        } else if (
          dbError.message?.includes("violates check constraint") &&
          dbError.message?.includes("valid_license_type")
        ) {
          setError("Please select a valid license type from the list.");
        } else {
          setError("Submission failed: " + dbError.message);
        }
        setLoading(false);
        return;
      }

      setSuccess("Your application was submitted successfully!");
      setLoading(false);
      // Optionally redirect or reset form here
      router.push("/therapist/dashboard");
    } catch (err: unknown) {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
      if (process.env.NODE_ENV === "development") {
        console.error(
          "Submission error:",
          err instanceof Error ? err.message : err
        );
      }
    }
  };

  // Step validation logic
  const isStepValid = (step: number) => {
    if (step === 1) {
      return !!form.full_name && !!form.email && !!form.time_zone;
    }
    if (step === 2) {
      // If user is licensed, validate license fields
      if (form.is_licensed === "yes") {
        return !!form.license_type && form.license_states.length > 0;
      }
      // If user is not licensed or hasn't selected, allow proceeding
      return true;
    }
    if (step === 3) {
      return (
        form.focus_areas.length > 0 &&
        form.orientation.length > 0 &&
        form.preferred_tone.length > 0 &&
        form.reflection_style.length > 0 &&
        form.primary_focus.length > 0
      );
    }
    if (step === 4) {
      return form.acknowledged;
    }
    return true;
  };

  // Get validation errors for a specific step
  const getStepErrors = (step: number): Record<string, string> => {
    const errors: Record<string, string> = {};

    if (step === 1) {
      if (!form.full_name) errors.full_name = "Full name is required";
      if (!form.email) errors.email = "Email is required";
      if (!form.time_zone) errors.time_zone = "Time zone is required";
    }

    if (step === 2) {
      // Only validate license fields if user explicitly selected "yes"
      if (form.is_licensed === "yes") {
        if (!form.license_type) {
          errors.license_type =
            "License type is required for licensed professionals";
        }
        if (form.license_states.length === 0) {
          errors.license_states =
            "At least one license state is required for licensed professionals";
        }
      }
    }

    if (step === 3) {
      if (form.focus_areas.length === 0)
        errors.focus_areas = "At least one focus area is required";
      if (form.orientation.length === 0)
        errors.orientation = "At least one orientation is required";
      if (form.preferred_tone.length === 0)
        errors.preferred_tone = "At least one preferred tone is required";
      if (form.reflection_style.length === 0)
        errors.reflection_style = "At least one reflection style is required";
      if (form.primary_focus.length === 0)
        errors.primary_focus = "At least one primary focus area is required";
    }

    if (step === 4) {
      if (!form.acknowledged)
        errors.acknowledged = "You must acknowledge the terms to continue";
    }

    return errors;
  };

  const scrollToFormTop = () => {
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const nextStep = () => {
    setStepError(null);
    setFieldErrors({});

    if (!isStepValid(currentStep)) {
      const errors = getStepErrors(currentStep);
      setFieldErrors(errors);
      showToast({
        type: "error",
        title: "Error",
        message: "Please fill all required fields before continuing.",
        duration: 6000,
      });
      setStepError("Please fill all required fields before continuing.");
      scrollToFormTop();
      return;
    }

    if (currentStep < 4) {
      setCurrentStep(currentStep + 1);
      scrollToFormTop();
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      scrollToFormTop();
    }
  };

  const renderStep1 = () => (
    <div className="space-y-6 ">
      <div className="bg-[#273445] text-white p-4 rounded-t-lg h-[126px] flex flex-col items-center justify-center">
        <h2 className="text-[26px]  w-full font-medium leading-tight tracking-[-0.06em] text-start">
          Personal & Contact Info
        </h2>
        <h3 className="text-[18px] font-medium leading-relaxed tracking-[-0.03em] text-start w-full">
          Let&apos;s start with your basic information
        </h3>
      </div>

      <div className="px-10">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-green-800 text-sm">
            This information will be used to create your professional profile
            and contact you about your Sprixle Guide account.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Input
              name="full_name"
              value={form.full_name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
              readOnly={true}
              error={fieldErrors.full_name}
              label="Full Name"
            />
          </div>

          <div>
            <Input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="Enter your email address"
              required
              readOnly={true}
              error={fieldErrors.email}
              label="Email Address"
            />
          </div>

          <div>
            <Input
              name="practice_name"
              value={form.practice_name}
              onChange={handleChange}
              placeholder="Enter your practice name (optional)"
              label="Practice Name"
            />
          </div>

          <div>
            <Select
              name="time_zone"
              value={form.time_zone}
              onChange={handleChange}
              options={timeZones}
              placeholder="Select your time zone"
              required
              error={fieldErrors.time_zone}
              label="Time Zone"
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between p-3 rounded-[10px] min-h-[93px] bg-[#F9FAFB] mt-7">
            <div className="flex flex-col gap-2 p-2">
              <label className="block mb-2 text-[18px] font-medium leading-none text-black font-inter opacity-100">
                Email Summaries
              </label>
              <span className="text-[16px] leading-none font-medium text-gray-600 font-inter tracking-[-0.02em] opacity-100">
                Receive weekly summaries of your client&apos;s journaling
                progress
              </span>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="email_summaries"
                checked={form.email_summaries === "yes"}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    email_summaries: e.target.checked ? "yes" : "no",
                  }))
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-transparent rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--focus-ring)]"></div>
            </label>
          </div>
        </div>
      </div>
    </div>
  );

  const renderStep2 = () => (
    <div className="space-y-6">
      <div className="bg-[#273445] text-white p-4 rounded-t-lg h-[126px] flex flex-col items-center justify-center">
        <h2 className="text-[26px]  w-full font-medium leading-tight tracking-[-0.06em] text-start">
          Credentials & Licensing
        </h2>
        <h3 className="text-[18px] font-medium leading-relaxed tracking-[-0.03em] text-start w-full">
          Help us verify your professional credentials
        </h3>
      </div>

      <div className="px-10">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-green-800 text-sm">
            This information helps us verify your professional credentials and
            determine your eligibility to guide clients.
          </p>
        </div>

        <div>
          <div className="flex items-center justify-between p-3 rounded-[10px] min-h-[93px] bg-[#F9FAFB] mt-7">
            <div className="flex flex-col gap-2">
              <label className="block mb-2 text-[18px] font-medium leading-none text-black font-inter opacity-100">
                Are you a licensed mental health professional?
                {/* <span className="text-red-500">*</span> */}
              </label>
              <p className="text-[16px] leading-none font-medium text-gray-600 font-inter tracking-[-0.02em] opacity-100">
                This includes licensed therapists, counselors, social workers
                and psychologists.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                name="is_licensed"
                checked={form.is_licensed === "yes"}
                onChange={(e) =>
                  setForm((prev) => ({
                    ...prev,
                    is_licensed: e.target.checked ? "yes" : "no",
                  }))
                }
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-transparent rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--focus-ring)]"></div>
            </label>
          </div>
        </div>

        {form.is_licensed === "yes" && (
          <div className="flex flex-col gap-6 mt-6">
            <div>
              <Select
                name="license_type"
                value={form.license_type}
                onChange={handleChange}
                options={licenseTypes}
                placeholder="Select your license type"
                required
                error={fieldErrors.license_type}
                label="What type of license do you hold?"
              />
            </div>

            <CheckboxGroup
              name="license_states"
              value={form.license_states}
              onChange={handleChange}
              label="State(s) where you are licensed"
              required
              options={usStates.map((state) => ({
                label: state,
                value: state,
              }))}
              columns={4}
              maxHeight="min-h-[411px]"
              error={fieldErrors.license_states}
            />

            <div>
              <Input
                name="license_number"
                value={form.license_number}
                onChange={handleChange}
                placeholder="Enter your license number"
                label="License Number (Optional)"
              />
            </div>

            <div>
              <div className="flex items-center justify-between p-3 rounded-[10px] min-h-[93px] bg-[#F9FAFB]">
                <div className="flex flex-col gap-2">
                  <label className="block mb-2 text-[18px] font-medium leading-none text-black font-inter opacity-100">
                    Display credentials on public profile
                  </label>
                  <span className="text-[16px] leading-none font-medium text-gray-600 font-inter tracking-[-0.02em] opacity-100">
                    Show your license type and credentials to potential clients
                  </span>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    name="show_credentials_publicly"
                    checked={form.show_credentials_publicly === "yes"}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        show_credentials_publicly: e.target.checked
                          ? "yes"
                          : "no",
                      }))
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-transparent rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--focus-ring)]"></div>
                </label>
              </div>
            </div>

            <div>
              <label className="block mb-2 text-[18px] font-medium leading-none text-black font-inter opacity-100">
                Upload License or Credential Document
              </label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center min-h-[168px]  flex flex-col items-center justify-center">
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileChange}
                  className="hidden"
                  id="license-upload"
                />
                <label
                  htmlFor="license-upload"
                  className="cursor-pointer flex gap-3 flex-col">
                  <div className="text-gray-400 text-4xl flex justify-center items-center">
                    <Image
                      src="/images/icons/upload-icon.svg"
                      alt="Upload document"
                      width={30}
                      height={30}
                    />
                  </div>
                  <p className="w-full min-h-[22px] text-[18px] leading-[18px] font-medium tracking-normal text-gray-600 opacity-100 text-center ">
                    Click to upload document
                  </p>

                  <p className="w-full h-[19px] text-[16px] leading-[16px] font-medium tracking-[-0.02em] text-gray-500 opacity-100">
                    PDF, JPEG, PNG accepted
                  </p>
                </label>
                {/* Preview for image or PDF */}
                {licenseFilePreview &&
                  licenseFileType?.startsWith("image/") && (
                    <div className="mt-2">
                      <Image
                        src={licenseFilePreview}
                        alt="License Preview"
                        className="max-h-48 rounded border"
                        width={100}
                        height={100}
                      />
                    </div>
                  )}
                {licenseFilePreview &&
                  licenseFileType === "application/pdf" && (
                    <div className="mt-2 flex items-center gap-2">
                      <span className="inline-block bg-gray-200 px-2 py-1 rounded text-sm font-medium">
                        PDF File Selected
                      </span>
                      <a
                        href={licenseFilePreview}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-600 underline">
                        View PDF
                      </a>
                    </div>
                  )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderStep3 = () => (
    <div className="space-y-6">
      <div className="bg-[#273445] text-white p-4 rounded-t-lg h-[126px] flex flex-col items-center justify-center">
        <h2 className="text-[26px]  w-full font-medium leading-tight tracking-[-0.06em] text-start">
          Practice Focus & Customization
        </h2>
        <h3 className="text-[18px] font-medium leading-relaxed tracking-[-0.03em] text-start w-full">
          Customize your practice approach and preferences
        </h3>
      </div>

      <div className="px-10 flex flex-col gap-8">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-green-800 text-sm">
            This information helps Sprixle customize journaling responses to
            match your therapeutic approach and style.
          </p>
        </div>

        <div>
          <div className="flex flex-wrap ">
            <CheckboxGroup
              name="focus_areas"
              value={form.focus_areas}
              onChange={handleChange}
              className="w-full"
              label="Practice Focus Areas"
              subtitle="Select the areas you specialize in or commonly work with"
              required
              columns={3}
              borderColor="border-transparent"
              options={focusAreaOptions.map((area) => ({
                label: area,
                value: area,
              }))}
            />
            {/* {focusAreaOptions.map((area) => (
              <label key={area} className="flex items-center  gap-2 w-[280px]">
                <input
                  type="checkbox"
                  name="focus_areas"
                  value={area}
                  checked={form.focus_areas.includes(area)}
                  onChange={handleChange}
                  className="w-[19px] h-[19px] rounded-xl border border-[#252525] opacity-100 accent-[#252525]"
                />
                <span className=" min-h-[19px]  text-[16px] leading-[16px] font-medium tracking-[-0.02em] text-[#252525] opacity-100 flex items-center">
                  {area}
                </span>
              </label>
            ))} */}
          </div>
        </div>

        <div>
          <label className=" flex flex-col gap-2 mb-6">
            <h2 className="w-full min-h-[22px] text-[#252525] text-[18px] leading-[18px] font-medium tracking-normal opacity-100">
              Theoretical Orientation / Approach{" "}
              <span className="text-red-500">*</span>
            </h2>

            <h3 className="w-full text-[#6B7280] min-h-[19px] text-[16px] leading-[16px] font-medium tracking-[-0.02em] opacity-100">
              Select all that apply. You can choose multiple if you use an
              integrative or eclectic approach.
            </h3>
          </label>
          <div className="space-y-4">
            <CheckboxSection
              name="orientation"
              value={form.orientation}
              onChange={handleChange}
              title="Cognitive & Behavioral"
              options={orientationOptions.slice(0, 4).map((orientation) => ({
                label: orientation,
                value: orientation,
              }))}
              columns={2}
              error={fieldErrors.orientation}
            />

            <CheckboxSection
              name="orientation"
              value={form.orientation}
              onChange={handleChange}
              title="Psychodynamic & Relational"
              options={orientationOptions.slice(4, 8).map((orientation) => ({
                label: orientation,
                value: orientation,
              }))}
              columns={2}
              error={fieldErrors.orientation}
            />

            <CheckboxSection
              name="orientation"
              value={form.orientation}
              onChange={handleChange}
              title="Humanistic & Experiential"
              options={orientationOptions.slice(8, 12).map((orientation) => ({
                label: orientation,
                value: orientation,
              }))}
              columns={2}
              error={fieldErrors.orientation}
            />

            <CheckboxSection
              name="orientation"
              value={form.orientation}
              onChange={handleChange}
              title="Systems & Contextual"
              options={orientationOptions.slice(12, 16).map((orientation) => ({
                label: orientation,
                value: orientation,
              }))}
              columns={2}
              error={fieldErrors.orientation}
            />

            <CheckboxSection
              name="orientation"
              value={form.orientation}
              onChange={handleChange}
              title="Evidence-Based & Integrative"
              options={orientationOptions.slice(16, 20).map((orientation) => ({
                label: orientation,
                value: orientation,
              }))}
              columns={2}
              error={fieldErrors.orientation}
            />

            <CheckboxSection
              name="orientation"
              value={form.orientation}
              onChange={handleChange}
              title="Somatic & Trauma-Informed"
              options={orientationOptions.slice(20, 24).map((orientation) => ({
                label: orientation,
                value: orientation,
              }))}
              columns={2}
              error={fieldErrors.orientation}
            />

            <CheckboxSection
              name="orientation"
              value={form.orientation}
              onChange={handleChange}
              title="Alternative & Coaching Modalities"
              options={orientationOptions.slice(24, 27).map((orientation) => ({
                label: orientation,
                value: orientation,
              }))}
              columns={2}
              error={fieldErrors.orientation}
            />

            <CheckboxSection
              name="orientation"
              value={form.orientation}
              onChange={handleChange}
              title="Educational & School-Based Counseling"
              options={orientationOptions.slice(27, 30).map((orientation) => ({
                label: orientation,
                value: orientation,
              }))}
              columns={2}
              error={fieldErrors.orientation}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <MultiSelect
              label="Preferred Reflection Style"
              required
              options={reflectionStyles.map((style) => ({
                label: style,
                value: style,
              }))}
              value={form.reflection_style}
              onChange={(selected) =>
                setForm((prev) => ({ ...prev, reflection_style: selected }))
              }
              placeholder="Select styles..."
              className="mt-2"
            />
            {fieldErrors.reflection_style && (
              <p className="text-red-500 text-sm mt-1">
                {fieldErrors.reflection_style}
              </p>
            )}
          </div>

          <div>
            <MultiSelect
              label="Preferred Tone for Reflections"
              required
              options={toneOptions.map((tone) => ({
                label: tone,
                value: tone,
              }))}
              value={form.preferred_tone}
              onChange={(selected) =>
                setForm((prev) => ({ ...prev, preferred_tone: selected }))
              }
              placeholder="Select preferred tones..."
              className="mt-2"
            />
            {fieldErrors.preferred_tone && (
              <p className="text-red-500 text-sm mt-1">
                {fieldErrors.preferred_tone}
              </p>
            )}
          </div>
        </div>

        <div>
          <MultiSelect
            label="Primary Focus Areas for Journaling"
            required
            options={primaryFocusOptions.map((option) => ({
              label: option,
              value: option,
            }))}
            value={form.primary_focus}
            onChange={(selected) =>
              setForm((prev) => ({ ...prev, primary_focus: selected }))
            }
            placeholder="Select focus areas..."
            className="mt-2"
          />
          {fieldErrors.primary_focus && (
            <p className="text-red-500 text-sm mt-1">
              {fieldErrors.primary_focus}
            </p>
          )}
        </div>

        <div>
          <label className="w-full min-h-[22px] text-[#1A232E] text-[18px] leading-[18px] font-medium tracking-normal opacity-100">
            Custom Prompt Requests
          </label>
          <textarea
            name="custom_prompt"
            value={form.custom_prompt}
            onChange={handleChange}
            placeholder="Describe any specific prompting styles, techniques, or approach you'd like incorporated into client journaling..."
            rows={3}
            className="w-full h-[115px] border border-[#D9D9D9] rounded-[10px] px-4 text-[#1A232E] text-base focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)] opacity-100 py-2"
          />
        </div>

        <div>
          <label className="w-full min-h-[22px] text-[#1A232E] text-[18px] leading-[18px] font-medium tracking-normal opacity-100">
            Additional Notes
          </label>
          <textarea
            name="additional_notes"
            value={form.additional_notes}
            onChange={handleChange}
            placeholder="Any other information about your practice, approach, or preferences..."
            rows={3}
            className="w-full h-[115px] border border-[#D9D9D9] rounded-[10px] px-4 text-[#1A232E] text-base focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)] opacity-100 py-2"
          />
        </div>
      </div>
    </div>
  );

  const renderStep4 = () => (
    <div className="space-y-6">
      <div className="bg-[#273445] text-white p-4 rounded-t-lg h-[126px] flex flex-col items-center justify-center">
        <h2 className="text-[26px]  w-full font-medium leading-tight tracking-[-0.06em] text-start">
          Consent & Acknowledgment
        </h2>
        <h3 className="text-[18px] font-medium leading-relaxed tracking-[-0.03em] text-start w-full">
          Review and acknowledge practice guidelines
        </h3>
      </div>

      <div className="px-10 gap-5 flex flex-col">
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
          <p className="text-green-800 text-sm">
            Please read and acknowledge the following practice guidelines before
            submitting your application.
          </p>
        </div>

        <div className="w-full min-h-[605px] p-5 bg-white border border-[#D1DFD6] rounded-[10px] opacity-100">
          <div className="flex items-center gap-2">
            <Image
              src="/images/icons/shield.svg"
              alt="Practice Guidelines"
              width={28}
              height={28}
            />
            <h4 className="w-full min-h-[27px] text-[22px] leading-[22px] font-semibold tracking-[-0.02em] text-[#252525] opacity-100">
              Practice Guidelines & Responsibilities
            </h4>
          </div>
          <div className=" flex flex-col gap-5 mt-6">
            <div className="w-full min-h-[114px] bg-[#F1F6FC] border border-[#D1DFD6] rounded-[10px] opacity-100 p-4">
              <div className="flex items-center px-5 gap-4  ">
                <div className="flex items-start justify-center  sm:min-h-full lg:min-h-[74px]">
                  <Image
                    src="/images/icons/caution.svg"
                    alt="Warning"
                    width={30}
                    height={30}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="w-full min-h-[30px] text-[18px] leading-[18px] font-semibold tracking-[-0.02em] text-[#252525] opacity-100 flex items-center">
                    Not a Replacement for Therapy
                  </h3>

                  <p className="w-full min-h-[44px] text-[16px] leading-[22px] font-medium tracking-[-0.02em] text-[#6B7280] opacity-100">
                    Sprixle&apos;s journaling responses are supplemental tools
                    and do not replace therapy, crisis intervention, or
                    professional clinical judgement.
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full min-h-[114px] bg-[#EFEBF2] border border-[#EFEBF2] rounded-[10px] opacity-100 p-4">
              <div className="flex items-center px-5 gap-4  ">
                <div className="flex items-start justify-center  sm:min-h-full lg:min-h-[74px]">
                  <Image
                    src="/images/icons/heart-1.svg"
                    alt="Warning"
                    width={30}
                    height={30}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="w-full min-h-[30px] text-[18px] leading-[18px] font-semibold tracking-[-0.02em] text-[#252525] opacity-100 flex items-center">
                    Tone & Style Prioritization
                  </h3>

                  <p className="w-full min-h-[44px] text-[16px] leading-[22px] font-medium tracking-[-0.02em] text-[#6B7280] opacity-100">
                    Sprixle will prioritize your selected tone and style
                    preferences unless overridden by client needs for emotional
                    safety or crisis situations.
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full min-h-[114px] bg-[#EFFDF4] border border-[#EFFDF4] rounded-[10px] opacity-100 p-4">
              <div className="flex items-center px-5 gap-4  ">
                <div className="flex items-start justify-center  sm:min-h-full lg:min-h-[74px]">
                  <Image
                    src="/images/icons/people.svg"
                    alt="Warning"
                    width={30}
                    height={30}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="w-full min-h-[30px] text-[18px] leading-[18px] font-semibold tracking-[-0.02em] text-[#252525] opacity-100 flex items-center">
                    Clinical Responsibility
                  </h3>

                  <p className="w-full min-h-[44px] text-[16px] leading-[22px] font-medium tracking-[-0.02em] text-[#6B7280] opacity-100">
                    If you are a licensed professional, you remain clinically
                    responsible for your client&apos;s care and treatment
                    decisions.
                  </p>
                </div>
              </div>
            </div>

            <div className="w-full min-h-[114px] bg-[#FCFAEF] border border-[#FCFAEF] rounded-[10px] opacity-100 p-4">
              <div className="flex items-center px-5 gap-4  ">
                <div className="flex items-start justify-center sm:min-h-full lg:min-h-[74px]">
                  <Image
                    src="/images/icons/support.svg"
                    alt="Warning"
                    className=" w-[30px] h-[30px]"
                    width={30}
                    height={30}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <h3 className="w-full min-h-[30px] text-[18px] leading-[18px] font-semibold tracking-[-0.02em] text-[#252525] opacity-100 flex items-center">
                    Support Tool Classification
                  </h3>

                  <p className="w-full min-h-[44px] text-[16px] leading-[22px] font-medium tracking-[-0.02em] text-[#6B7280] opacity-100">
                    Sprixle is a support tool designed to enhance the
                    therapeutic work, not a clinical treatment provider or
                    crisis intervention services
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full min-h-[244px] p-5  border border-[#D1DFD6] rounded-[10px] opacity-100 flex flex-col justify-center gap-5">
          {/* <div>
            <label className="block mb-2 font-medium">Client Match Code</label>
            <input
              name="client_match_code"
              value={form.client_match_code}
              onChange={handleChange}
              placeholder="Enter client match code (optional)"
              className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
            />
          </div> */}

          <div className="space-y-4 flex flex-col gap-5 ">
            <label className="flex items-start space-x-3 ">
              <input
                type="checkbox"
                name="acknowledged"
                checked={form.acknowledged}
                onChange={handleChange}
                required
                className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-transparent rounded-4xl peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--focus-ring)] accent-[#252525]"
              />
              <div>
                <span className="w-full min-h-[22px] text-[18px] leading-[18px] font-semibold tracking-[-0.02em] text-[#252525] opacity-100">
                  I acknowledge and agree to the Practice Guidelines
                  <span className="text-red-500">*</span>
                </span>
                {/* Error message always shown below checkbox label */}
                {fieldErrors.acknowledged && (
                  <div className="mt-2">
                    <p className="text-red-500 text-sm font-semibold">
                      {fieldErrors.acknowledged}
                    </p>
                  </div>
                )}

                <ul className="text-sm text-gray-600 mt-2 space-y-2">
                  <li className="flex items-center gap-2">
                    <span className="w-full min-h-[22px] text-[16px] leading-[22px] font-medium tracking-[-0.02em] text-[#6B7280] opacity-100">
                      By checking this box, I confirm that I understand:
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Image
                      src="/images/icons/ellipse.svg"
                      alt="Warning"
                      width={20}
                      height={20}
                    />
                    <span className="w-full min-h-[22px] text-[16px] leading-[22px] font-medium tracking-[-0.02em] text-[#6B7280] opacity-100">
                      Sprixle&apos;s journaling responses do not replace therapy
                      or crisis intervention
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Image
                      src="/images/icons/ellipse.svg"
                      alt="Warning"
                      width={20}
                      height={20}
                    />
                    <span className="w-full min-h-[22px] text-[16px] leading-[22px] font-medium tracking-[-0.02em] text-[#6B7280] opacity-100">
                      Sprixle will prioritize my selected tone/style unless
                      overridden for client safety
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Image
                      src="/images/icons/ellipse.svg"
                      alt="Warning"
                      width={20}
                      height={20}
                    />
                    <span className="w-full min-h-[22px] text-[16px] leading-[22px] font-medium tracking-[-0.02em] text-[#6B7280] opacity-100">
                      I remain clinically responsible for my clients if I am a
                      licensed professional
                    </span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Image
                      src="/images/icons/ellipse.svg"
                      alt="Warning"
                      width={20}
                      height={20}
                    />
                    <span className="w-full min-h-[22px] text-[16px] leading-[22px] font-medium tracking-[-0.02em] text-[#6B7280] opacity-100">
                      Sprixle is a support tool, not a clinical treatment
                      provider
                    </span>
                  </li>
                </ul>
              </div>
            </label>
          </div>
        </div>
        {!form.acknowledged ? (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <div className="text-yellow-600">
                <Image
                  src="/images/icons/caution-yellow.svg"
                  alt="Warning"
                  width={20}
                  height={20}
                />
              </div>
              <span className="w-full min-h-[30px] text-[16px] leading-[28px] font-medium tracking-normal text-[#273445] align-middle opacity-100">
                You must acknowledge the practice guidelines to complete your
                application.
              </span>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      case 4:
        return renderStep4();
      default:
        return renderStep1();
    }
  };

  useEffect(() => {
    if (error) {
      showToast({
        type: "error",
        title: "Error",
        message: error,
        duration: 6000,
      });
    }
  }, [error, showToast]);

  const steps = [
    { id: 1, title: "Personal & Contact Info" },
    { id: 2, title: "Credentials & Licensing" },
    { id: 3, title: "Practice Focus & Customization" },
    { id: 4, title: "Consent & Acknowledgement" },
  ];

  if (checkingSubmission) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span>Loading...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-[1109px] mx-auto  py-2" ref={formRef}>
        <h1 className="text-3xl text-[#181D27] font-bold text-center mb-2">
          Guide Profile Form
        </h1>
        <p className="text-center text-gray-600 mb-8">
          Please complete all sections to set up your Sprixle Guide profile
        </p>

        {/* Progress Indicator */}
        <Stepper steps={steps} currentStep={currentStep} />

        {/* Step error display */}
        {stepError && (
          <div className=" mt-2  mb-5">
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded">
              {stepError}
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-lg shadow-sm overflow-hidden pb-5">
          {renderStep()}

          {error && (
            <div className="px-10 mt-5">
              <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded">
                <p>{error}</p>
              </div>
            </div>
          )}
          {success && (
            <div className="px-10 mt-5">
              <div className="p-4 bg-green-50 border border-green-200 text-green-700 rounded">
                <p>{success}</p>
              </div>
            </div>
          )}
        </form>
        <div className="flex justify-between bg-gray-50 mt-10">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 1 || loading || !!success}
            className="px-6 py-2 text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed">
            Previous
          </button>
          {currentStep < 4 ? (
            <button
              type="button"
              onClick={nextStep}
              disabled={loading || !!success}
              className="px-6 py-2 bg-[#7591B0] text-white rounded-md hover:bg-[#273445] disabled:opacity-50 disabled:cursor-not-allowed">
              Next Section
            </button>
          ) : (
            <form onSubmit={handleSubmit}>
              <button
                type="submit"
                disabled={loading || !!success}
                className="px-6 py-2 bg-[#7591B0] text-white rounded-md hover:bg-[#273445] disabled:opacity-50 disabled:cursor-not-allowed">
                {loading
                  ? "Submitting..."
                  : success
                  ? "Submitted"
                  : "Submit Application"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default TherapistIntakeForm;
