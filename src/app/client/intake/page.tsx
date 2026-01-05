"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";
import {
  Input,
  Select,
  Radio,
  RadioBox,
  CheckboxGroup,
  useToast,
} from "@/components";
import moment from "moment-timezone";
import Stepper from "@/components/Stepper";

type ClientIntakeForm = {
  // Step 1: Personal Info
  full_name: string;
  email: string;
  secondary_email: string;
  age_range: string;
  timezone: string;
  username: string;
  currently_living_usa: string;

  // Step 2: Tone Preferences
  communication_tone: string[];
  humor_preference: string;
  response_depth: string;

  // Step 3: Reflection Style
  reflection_frequency: string;
  reflection_style: string[];
  reflection_approach: string;

  // Step 4: Journaling Track
  auto_assign_track: string;
  journaling_goals: string[];
  custom_goal: string;
  support_style: string;

  // Step 5: Therapist Match
  therapist_preference: string;
  therapist_email: string;
  gender_preference: string;
  therapist_specializations: string[];
  session_frequency: string;
  therapy_experience: string;

  // Step 6: Privacy Settings
  data_sharing: string;
  anonymous_usage_analytics: boolean;
  email_updates: boolean;
  weekly_progress_reports: boolean;
  consent: boolean;
};

const initialForm: ClientIntakeForm = {
  full_name: "",
  email: "",
  secondary_email: "",
  age_range: "",
  timezone: "",
  username: "",
  currently_living_usa: "",
  communication_tone: [],
  humor_preference: "",
  response_depth: "",
  reflection_frequency: "",
  reflection_style: [],
  reflection_approach: "",
  auto_assign_track: "",
  journaling_goals: [],
  custom_goal: "",
  support_style: "",
  therapist_preference: "",
  therapist_email: "",
  gender_preference: "",
  therapist_specializations: [],
  session_frequency: "",
  therapy_experience: "",
  data_sharing: "",
  anonymous_usage_analytics: false,
  email_updates: false,
  weekly_progress_reports: false,
  consent: false,
};

const ageRangeOptions = [
  "13-17",
  "18-24",
  "25-34",
  "35-44",
  "45-54",
  "55-64",
  "65+",
];

const timezoneOptions = [
  { label: "Eastern Time (EST)", value: "America/New_York" },
  {
    label: "Central Time (CST)",
    value: "America/Chicago",
  },
  {
    label: "Mountain Time (MST)",
    value: "America/Denver",
  },
  {
    label: "Pacific Time (PST)",
    value: "America/Los_Angeles",
  },
  {
    label: "Greenwich Mean Time (GMT)",
    value: "Etc/Greenwich",
  },
  {
    label: "Central European Time (CET)",
    value: "Europe/Berlin",
  },
];

const communicationToneOptions = [
  {
    value: "compassionate",
    label: "Compassionate",
    description:
      "Warm, understanding tone that prioritizes emotional safety and empathy.",
  },
  {
    value: "motivational",
    label: "Motivational",
    description:
      "Energetic and inspiring tone that encourages positive action and forward movement.",
  },
  {
    value: "neutral",
    label: "Neutral",
    description:
      "Calm and objective tone that avoids emotional language while providing support.",
  },
  {
    value: "direct",
    label: "Direct",
    description:
      "Straightforward and clear tone that offers honest feedback and practical reflections.",
  },
  {
    value: "reflective",
    label: "Reflective",
    description:
      "Thoughtful tone that mirrors and explores emotions and experiences.",
  },
  {
    value: "empowering",
    label: "Empowering",
    description:
      "Builds confidence and autonomy by focusing on strengths and abilities.",
  },
  {
    value: "supportive",
    label: "Supportive",
    description:
      "Reassuring tone offering steady encouragement and a sense of being cared for.",
  },
  {
    value: "encouraging",
    label: "Encouraging",
    description:
      "Optimistic and uplifting tone that celebrates small wins and progress.",
  },
  {
    value: "solution_focused",
    label: "Solution Focused",
    description:
      "Action-oriented tone emphasizing practical solutions and achievable goals.",
  },
  {
    value: "affirming",
    label: "Affirming",
    description: "Validates experiences and emotions without judgement.",
  },
  {
    value: "warm",
    label: "Warm",
    description:
      "Friendly and welcoming tone that creates a sense of comfort and belonging.",
  },
  {
    value: "creative_metaphorical",
    label: "Creative/Metaphorical",
    description:
      "Expressive tone that uses metaphors, imagery, and symbolism to reflect emotional truth.",
  },

  {
    value: "insightful",
    label: "Insightful",
    description:
      "Offers deep, meaningful perspectives to prompt greater self-awareness.",
  },
  {
    value: "gentle",
    label: "Gentle",
    description:
      "Soft, tender tone that is particularly sensitive to vulnerability and emotional wounds.",
  },
  {
    value: "curious",
    label: "Curious",
    description:
      "Open, inquisitive tone that invites exploration without assumptions.",
  },
  {
    value: "professional",
    label: "Professional",
    description:
      "Formal and polished tone that maintains clear boundaries while remaining supportive.",
  },
];

const humorPreferenceOptions = [
  {
    value: "serious_focused",
    label: "I prefer the tone to remain serious and focused.",
  },
  {
    value: "light_humor",
    label: "I appreciate light humor and playfulness when appropriate.",
  },
  {
    value: "mixed_context",
    label: "No strong preference - a mix is fine depending on the context.",
  },
];

const responseDepthOptions = [
  {
    value: "Short & Focused: “Brief responses (just a few sentences).”",
    label: "Short & Focused: “Brief responses (just a few sentences).”",
  },
  {
    value:
      "Moderate: “A moderate length (a paragraph or two with some detail).”",
    label:
      "Moderate: “A moderate length (a paragraph or two with some detail).”",
  },
  {
    value:
      "Detailed: “Longer, detailed responses (thorough explanations and exploration).”",
    label:
      "Detailed: “Longer, detailed responses (thorough explanations and exploration).”",
  },
];

const reflectionFrequencyOptions = [
  {
    value: "daily",
    label: "Daily",
    description: "Every day after journaling",
  },
  {
    value: "weekly",
    label: "Weekly",
    description: "Once per week",
  },
  {
    value: "as_needed",
    label: "As Needed",
    description: "When I choose to reflect",
  },
];

const reflectionStyleOptions = [
  {
    value: "mirror",
    label: "Mirror",
    description:
      "Echoing your thoughts and feelings without adding interpretation.",
  },
  {
    value: "interpretive",
    label: "Interpretive",
    description: "Offering thoughtful analysis to uncover deeper meaning.",
  },
  {
    value: "coaching",
    label: "Coaching",
    description: "Focused on goal-setting, action steps, and encouragement.",
  },
  {
    value: "validating",
    label: "Validating",
    description: "Affirming your experiences and emotions with empathy.",
  },
  {
    value: "explorative",
    label: "Explorative",
    description: "Encouraging curiosity and deeper self-reflection.",
  },
  {
    value: "directive",
    label: "Directive",
    description:
      "Offering clear guidance and focused next steps when appropriate.",
  },
  {
    value: "socratic_questioning",
    label: "Socratic Questioning",
    description: "Using open-ended questions to foster deeper thinking.",
  },
  {
    value: "strengths_based",
    label: "Strengths-Based",
    description: "Highlighting your strengths and positive attributes.",
  },
  {
    value: "narrative",
    label: "Narrative",
    description: "Organizes reflections like a personal story",
  },
  {
    value: "creative",
    label: "Creative",
    description: "Uses metaphor, symbols, or analogies.",
  },
];

const reflectionApproachOptions = [
  {
    value: "Mostly guiding questions - help me explore my thoughts.",
    label: "Mostly guiding questions - help me explore my thoughts.",
  },
  {
    value:
      "Mostly direct insights - or reflections that shed new perspectives.",
    label:
      "Mostly direct insights - or reflections that shed new perspectives.",
  },
  {
    value: "A mix of both is great",
    label: "A mix of both is great",
  },
];

const autoAssignTrackOptions = [
  {
    value: "yes",
    label: "Yes",
  },
  {
    value: "no",
    label: "No",
  },
];

const currentlyLivingUSAOptions = [
  {
    value: "yes",
    label: "Yes",
  },
  {
    value: "no",
    label: "No",
  },
];

const journalingGoalsOptions = [
  {
    value:
      "Anxiety Support- Manage anxious thoughts and build coping strategies.",
    label:
      "Anxiety Support- Manage anxious thoughts and build coping strategies.",
    description: "Manage anxious thoughts and build coping strategies.",
  },
  {
    value:
      "Trauma Processing-Gently explore past experiences and create emotional safety.",
    label:
      "Trauma Processing-Gently explore past experiences and create emotional safety.",
    description: "Gently explore past experiences and create emotional safety.",
  },
  {
    value:
      "Grief & Loss Healing-Reflect on grief and support emotional healing through journaling.",
    label:
      "Grief & Loss Healing-Reflect on grief and support emotional healing through journaling.",
    description:
      "Reflect on grief and support emotional healing through journaling.",
  },
  {
    value:
      "Relationship Reflection- Explore relational dynamics, communication, and personal growth.",
    label:
      "Relationship Reflection- Explore relational dynamics, communication, and personal growth.",
    description:
      "Explore relational dynamics, communication, and personal growth.",
  },
  {
    value: "Emotional Awareness- Identify, name, and understand emotions.",
    label: "Emotional Awareness- Identify, name, and understand emotions.",
    description: "Identify, name, and understand emotions.",
  },
  {
    value: "Mindfulness Practice- Build present-moment awareness and calmness.",
    label: "Mindfulness Practice- Build present-moment awareness and calmness.",
    description: "Build present-moment awareness and calmness.",
  },
  {
    value:
      "Self-Compassion Growth- Foster self-kindness and resilience through reflection.",
    label:
      "Self-Compassion Growth- Foster self-kindness and resilience through reflection.",
    description: "Foster self-kindness and resilience through reflection.",
  },
  {
    value:
      "Life Goals and Motivation-Clarify goals and strenghten internal motivation.",
    label:
      "Life Goals and Motivation-Clarify goals and strenghten internal motivation.",
    description: "Clarify goals and strengthen internal motivation.",
  },
  {
    value:
      "Self-Esteem Building- Reinforce self-worth, strengths and confidence.",
    label:
      "Self-Esteem Building- Reinforce self-worth, strengths and confidence.",
    description: "Reinforce self-worth, strengths and confidence.",
  },
  {
    value: "Stress Management-Recognize, manage, and reduce daily stressors.",
    label: "Stress Management-Recognize, manage, and reduce daily stressors.",
    description: "Recognize, manage, and reduce daily stressors.",
  },
  {
    value: "Career and Purpose-Explore career goals and life aspirations.",
    label: "Career and Purpose-Explore career goals and life aspirations.",
    description: "Explore career goals and life aspirations.",
  },
  {
    value: "Other- Describe a custom focus that feels most relevant to you.",
    label: "Other- Describe a custom focus that feels most relevant to you.",
    description: "Describe a custom focus that feels most relevant to you.",
  },
];

const supportStyleOptions = [
  {
    value:
      "Guiding Questions: “I like being guided with questions that prompt me to reflect.”",
    label:
      "Guiding Questions: “I like being guided with questions that prompt me to reflect.”",
  },
  {
    value:
      "Affirmations & Validation: “I prefer supportive affirmations and feeling understood”",
    label:
      "Affirmations & Validation: “I prefer supportive affirmations and feeling understood”",
  },
  {
    value:
      "Insight & Reflection: “I appreciate insights, analysis, or gentle reflections to gain new perspectives.”",
    label:
      "Insight & Reflection: “I appreciate insights, analysis, or gentle reflections to gain new perspectives.”",
  },
  {
    value:
      "Just Listening: “I sometimes just need validation of my feelings, rather than analysis”",
    label:
      "Just Listening: “I sometimes just need validation of my feelings, rather than analysis”",
  },
  {
    value:
      "Mix/Not Sure: “A balanced mix or not sure- a bit of everything is okay. “Mix/Not Sure: “A balanced mix or not sure- a bit of everything is okay”",
    label:
      "Mix/Not Sure: “A balanced mix or not sure- a bit of everything is okay. “Mix/Not Sure: “A balancedmix or not sure- a bit of everything is okay”",
  },
];

const genderPreferenceOptions = [
  {
    value: "no_preference",
    label: "No preference",
  },
  {
    value: "female",
    label: "Female",
  },
  {
    value: "male",
    label: "Male",
  },
  {
    value: "non_binary",
    label: "Non-binary",
  },
];

const therapistSpecializationOptions = [
  { value: "anxiety_depression", label: "Anxiety & Depression" },
  { value: "trauma_ptsd", label: "Trauma & PTSD" },
  { value: "grief_loss", label: "Grief and Loss" },
  { value: "marriage_family", label: "Marriage & Family Issues" },
  { value: "parenting_support", label: "Parenting Support" },
  { value: "relationship_counseling", label: "Relationship Counseling" },
  { value: "lgbtq_support", label: "LGBTQ+ Support" },
  { value: "substance_addiction", label: "Substance Use and Addiction" },
  { value: "career_workplace", label: "Career Development & Workplace Stress" },
  { value: "chronic_illness", label: "Chronic Illness and Pain" },
  { value: "life_transitions", label: "Life Transitions" },
  { value: "self_esteem", label: "Self-Esteem and Confidence" },
  { value: "emotional_regulation", label: "Emotional Regulation" },
  { value: "anger_management", label: "Anger Management" },
  { value: "stress_management", label: "Stress Management" },
  { value: "mindfulness_meditation", label: "Mindfulness and Meditation" },
  { value: "spiritual_counseling", label: "Spiritual Counseling" },
  { value: "identity_exploration", label: "Identity Exploration" },
  { value: "eating_disorders", label: "Eating Disorders and Body Image" },
  { value: "attachment_relational", label: "Attachment & Relational Trauma" },
  { value: "adolescent_counseling", label: "Adolescent Counseling" },
  { value: "child_therapy", label: "Child Therapy" },
  { value: "domestic_violence", label: "Domestic Violence Recovery" },
  { value: "elderly_caregiver", label: "Elderly and Caregiver Support" },
  { value: "school_counseling", label: "School Counseling" },
  { value: "sexual_health", label: "Sexual Health & Intimacy" },
  { value: "veterans_military", label: "Veterans & Military Families" },
  { value: "life_coaching", label: "Life Coaching" },
  { value: "other", label: "Other" },
];

const sessionFrequencyOptions = [
  {
    value: "weekly",
    label: "Weekly sessions",
  },
  {
    value: "every_other_week",
    label: "Every other week",
  },
  {
    value: "monthly",
    label: "Monthly check-ins",
  },
  {
    value: "as_needed",
    label: "As needed basis",
  },
];

const steps = [
  { id: 1, title: "Personal Info", description: "Basic information about you" },
  {
    id: 2,
    title: "Tone Preferences",
    description: "How you prefer to communicate",
  },
  {
    id: 3,
    title: "Reflection Style",
    description: "Your reflection preferences",
  },
  {
    id: 4,
    title: "Journaling Track",
    description: "Your Journaling Goals",
  },
  {
    id: 5,
    title: "Therapist Match",
    description: "Professional support options",
  },
  {
    id: 6,
    title: "Privacy Settings",
    description: "Your data and communication prefrences",
  },
];

export default function ClientIntakeForm() {
  const [form, setForm] = useState<ClientIntakeForm>(initialForm);
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [checkingSubmission, setCheckingSubmission] = useState(true);
  const [checkingUsername, setCheckingUsername] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  const router = useRouter();
  const supabase = createClient();
  const { showToast } = useToast();

  // Check if user has already submitted the form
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
        .from("client_intake")
        .select("id")
        .eq("user_id", user.id)
        .maybeSingle();
      if (data) {
        router.replace("/client/dashboard");
        return;
      }
      setCheckingSubmission(false);
    };
    checkSubmission();
  }, [router, supabase]);

  // Pre-fill user info from session
  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) {
        const age = user.user_metadata?.age;

        let age_range = "";
        if (typeof age === "number") {
          if (age < 13) {
            age_range = "13-17";
          } else if (age >= 13 && age <= 17) {
            age_range = "13-17";
          } else if (age >= 18 && age <= 24) {
            age_range = "18-24";
          } else if (age >= 25 && age <= 34) {
            age_range = "25-34";
          } else if (age >= 35 && age <= 44) {
            age_range = "35-44";
          } else if (age >= 45 && age <= 54) {
            age_range = "45-54";
          } else if (age >= 55 && age <= 64) {
            age_range = "55-64";
          } else {
            age_range = "65+";
          }
        }
        setForm((prev) => ({
          ...prev,
          email: user.email || "",
          full_name:
            user.user_metadata?.full_name || user.user_metadata?.name || "",
          age_range: age_range,
        }));
      }
    };
    fetchUser();
  }, [supabase]);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;
    let checked = false;
    if (type === "checkbox") {
      checked = (e.target as HTMLInputElement).checked;
    }

    // Handle full name validation - only allow letters and spaces
    if (name === "full_name") {
      // Only allow letters, spaces, and common name characters like hyphens and apostrophes
      const nameRegex = /^[a-zA-Z\s\-']*$/;
      if (nameRegex.test(value) || value === "") {
        setForm((prev) => ({ ...prev, [name]: value }));
      }
      return; // Exit early for full_name handling
    }

    // Handle username input - prevent spaces
    if (name === "username") {
      // Remove spaces from username
      const usernameWithoutSpaces = value.replace(/\s/g, "");

      // Update form with username without spaces
      setForm((prev) => ({ ...prev, [name]: usernameWithoutSpaces }));

      // Clear username error if empty
      if (usernameWithoutSpaces === "") {
        setFieldErrors((prev) => {
          const newErrors = { ...prev };
          delete newErrors.username;
          return newErrors;
        });
      }

      return; // Exit early for username handling
    }

    if (type === "checkbox") {
      if (name === "communication_tone") {
        // Handle communication_tone as an array
        setForm((prev) => {
          const currentTones = Array.isArray(prev.communication_tone)
            ? prev.communication_tone
            : [];
          if (checked) {
            return { ...prev, [name]: [...currentTones, value] };
          } else {
            return {
              ...prev,
              [name]: currentTones.filter((tone) => tone !== value),
            };
          }
        });
      } else if (name === "reflection_style") {
        // Handle reflection_style as an array
        setForm((prev) => {
          const currentStyles = Array.isArray(prev.reflection_style)
            ? prev.reflection_style
            : [];
          if (checked) {
            return { ...prev, [name]: [...currentStyles, value] };
          } else {
            return {
              ...prev,
              [name]: currentStyles.filter((style) => style !== value),
            };
          }
        });
      } else if (name === "journaling_goals") {
        // Handle journaling_goals as an array
        setForm((prev) => {
          const currentGoals = Array.isArray(prev.journaling_goals)
            ? prev.journaling_goals
            : [];
          if (checked) {
            return { ...prev, [name]: [...currentGoals, value] };
          } else {
            return {
              ...prev,
              [name]: currentGoals.filter((goal) => goal !== value),
            };
          }
        });
      } else if (name === "therapist_specializations") {
        // Handle therapist_specializations as an array
        setForm((prev) => {
          const currentSpecializations = Array.isArray(
            prev.therapist_specializations
          )
            ? prev.therapist_specializations
            : [];
          if (checked) {
            return { ...prev, [name]: [...currentSpecializations, value] };
          } else {
            return {
              ...prev,
              [name]: currentSpecializations.filter((spec) => spec !== value),
            };
          }
        });
      } else {
        setForm((prev) => ({ ...prev, [name]: checked }));
      }
    } else if (name === "journaling_focus") {
      const target = e.target as HTMLSelectElement;
      const selectedOptions = Array.from(target.selectedOptions).map(
        (option) => option.value
      );
      setForm((prev) => ({ ...prev, [name]: selectedOptions }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const isStepValid = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!(
          form.full_name &&
          /^[a-zA-Z\s\-']+$/.test(form.full_name) && // Valid full name format
          form.email &&
          form.username &&
          !/\s/.test(form.username) && // No spaces in username
          form.age_range &&
          form.timezone &&
          form.currently_living_usa
        );
      case 2:
        return !!(
          (form.communication_tone.length > 0)
          // humor_preference and response_depth are now optional
        );
      case 3:
        return !!(
          form.reflection_frequency && form.reflection_style.length > 0
        );
      case 4:
        return !!(
          form.auto_assign_track &&
          form.journaling_goals.length >= 4 &&
          (!form.journaling_goals.some((goal) => goal.includes("Other-")) ||
            form.journaling_goals.some(
              (goal) => goal.includes("Other- ") && goal.length > 7
            ))
        );
      case 5:
        if (!form.therapist_preference) return false;
        if (form.therapist_preference === "therapist_partnership") {
          return !!(
            form.gender_preference &&
            form.therapist_specializations.length > 0 &&
            form.session_frequency
          );
        }
        return true;
      case 6:
        return !!(form.data_sharing && form.consent);
      default:
        return false;
    }
  };

  const getStepErrors = (step: number): Record<string, string> => {
    const errors: Record<string, string> = {};
    switch (step) {
      case 1:
        if (!form.full_name) errors.full_name = "Full name is required";
        else if (!/^[a-zA-Z\s\-']+$/.test(form.full_name))
          errors.full_name =
            "Full name can only contain letters, spaces, hyphens, and apostrophes";
        if (!form.email) errors.email = "Email is required";
        if (!form.age_range) errors.age_range = "Age range is required";
        if (!form.timezone) errors.timezone = "Timezone is required";
        if (!form.username) errors.username = "Username is required";
        else if (/\s/.test(form.username))
          errors.username = "Username cannot contain spaces";
        if (!form.currently_living_usa)
          errors.currently_living_usa =
            "Please select if you are currently living in the United States";
        break;
      case 2:
        if (form.communication_tone.length === 0)
          errors.communication_tone = "Communication tone is required";
        // humor_preference and response_depth are now optional
        break;
      case 3:
        if (!form.reflection_frequency)
          errors.reflection_frequency = "Reflection frequency is required";
        if (form.reflection_style.length === 0)
          errors.reflection_style = "Reflection style is required";
        break;
      case 4:
        if (!form.auto_assign_track)
          errors.auto_assign_track = "Auto assign track preference is required";
        if (form.journaling_goals.length === 0)
          errors.journaling_goals =
            "Please select at least one journaling goal";
        if (form.journaling_goals.length < 4)
          errors.journaling_goals = "Please select at least 4 goals.";
        if (
          form.journaling_goals.some((goal) => goal.includes("Other-")) &&
          !form.journaling_goals.some(
            (goal) => goal.includes("Other- ") && goal.length > 7
          )
        )
          errors.custom_goal = "Please describe your custom goal";
        break;
      case 5:
        if (!form.therapist_preference)
          errors.therapist_preference = "Therapist preference is required";
        if (form.therapist_preference === "therapist_partnership") {
          if (!form.gender_preference)
            errors.gender_preference = "Gender preference is required";
          if (form.therapist_specializations.length === 0)
            errors.therapist_specializations =
              "Please select at least one specialization";
          if (!form.session_frequency)
            errors.session_frequency = "Session frequency is required";
        }
        break;
      case 6:
        if (!form.data_sharing)
          errors.data_sharing = "Data sharing preference is required";
        if (!form.consent)
          errors.consent = "Consent to Privacy Settings required.";
        break;
    }
    return errors;
  };

  const scrollToFormTop = () => {
    if (formRef.current) {
      formRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const nextStep = async () => {
    setStepError(null);
    setFieldErrors({});

    // Special handling for step 1 - check username availability before proceeding
    if (currentStep === 1 && form.username) {
      setCheckingUsername(true);
      try {
        const { data, error } = await supabase
          .from("client_intake")
          .select("username")
          .eq("username", form.username)
          .maybeSingle();

        if (error) {
          console.error("Error checking username:", error);
          setStepError(
            "Error checking username availability. Please try again."
          );
          return;
        }

        // If data exists, username is taken
        if (data) {
          setFieldErrors((prev) => ({
            ...prev,
            username: "Username is already taken",
          }));
          setStepError("Please choose a different username.");
          return;
        }
      } catch (error) {
        console.error("Error checking username:", error);
        setStepError("Error checking username availability. Please try again.");
        return;
      } finally {
        setCheckingUsername(false);
      }
    }

    if (!isStepValid(currentStep)) {
      const errors = getStepErrors(currentStep);
      setFieldErrors(errors);
      showToast({
        type: "error",
        title: "Error",
        message: "Please fill all required fields before continuing.",
        duration: 6000,
      });
      setStepError("Please fill these required field.");
      scrollToFormTop();
      return;
    }

    if (currentStep < 6) {
      setCurrentStep(currentStep + 1);
      scrollToFormTop();
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
      setStepError(null);
      setFieldErrors({});
      scrollToFormTop();
    }
  };

  const handleSubmit = async () => {
    if (!isStepValid(currentStep)) {
      const errors = getStepErrors(currentStep);
      setFieldErrors(errors);
      // Show Toast Message
      showToast({
        type: "error",
        title: "Required Fields",
        message: "Please fill all required fields before submitting.",
        duration: 5000,
      });
      scrollToFormTop();
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setError("User not found");
        setLoading(false);
        return;
      }
      console.log(form.timezone, "Timezone selected by user");
      // Map to IANA timezone
      const timezone =
        timezoneOptions.find((option) => option.value === form.timezone)
          ?.value || "America/New_York"; // Default to Eastern Time if not found
      console.log(timezone, "timezone");

      // Get today's date in the user's timezone at 07:00
      const userLocal7am = moment.tz("07:00", "HH:mm", timezone);
      console.log(userLocal7am.format(), "User's local 7 AM time");

      // Convert to UTC
      const utcTime = userLocal7am.clone().utc().format("HH:mm");
      console.log(utcTime, "Converted UTC time for 7 AM");

      const payload = {
        ...form,
        user_id: user.id,
        created_at: new Date().toISOString(),
        stored_time_utc: utcTime, // Store the UTC time for 7 AM
      };
      
      const { error: dbError } = await supabase
        .from("client_intake")
        .insert([payload]);

      if (dbError) {
        if (
          dbError.code === "42501" ||
          dbError.message?.includes("row-level security")
        ) {
          setError(
            "You do not have permission to submit this form. Please contact support."
          );
        } else if (dbError.code === "23505") {
          setError("You have already submitted this form.");
        } else {
          setError("Submission failed: " + dbError.message);
        }
        setLoading(false);
        return;
      }

      const dailyPrompt = generateDailyJournalingPrompt(user.id);
      console.log(dailyPrompt, "Daily journaling prompt generated");
      setSuccess(true);
      setLoading(false);

      // Redirect to dashboard after a short delay
      setTimeout(() => {
        router.push("/client/dashboard");
      }, 2000);
    } catch {
      setError("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  const generateDailyJournalingPrompt = async (userId: string) => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BASE_URL}/api/daily-journaling-prompt`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId }),
        }
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching daily prompt:", error);
      return null;
    }
  };
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="flex flex-col gap-8 ">
            <div className="grid grid-cols-1 md:grid-cols-2 md:gap-14 gap-8 ">
              <div>
                <Input
                  name="full_name"
                  type="text"
                  value={form.full_name}
                  onChange={handleChange}
                  placeholder="Enter your full name (letters only)"
                  error={fieldErrors.full_name}
                  label="Full Name"
                  required
                  readOnly={true}
                  disabled={true}
                  pattern="[a-zA-Z\s\-']+"
                  title="Please enter only letters, spaces, hyphens, and apostrophes"
                />
              </div>
              <div>
                <Input
                  name="username"
                  type="text"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="Choose a username (no spaces allowed)"
                  required
                  error={fieldErrors.username}
                  label="Username"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 md:gap-14 gap-8">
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
                  disabled={true}
                />
              </div>
              <div>
                {/* <Input
                  name="secondary_email"
                  type="email"
                  value={form.secondary_email || ""}
                  onChange={handleChange}
                  placeholder="Enter your secondary email address"
                  error={fieldErrors.secondary_email}
                  label="Email Address (Optional)"
                /> */}
                <RadioBox
                  name="currently_living_usa"
                  value={form.currently_living_usa}
                  onChange={handleChange}
                  options={currentlyLivingUSAOptions}
                  label="Are you currently living in the United States?"
                  required
                  error={fieldErrors.currently_living_usa}
                  columns={2}
                  gap={4}
                  borderColor="border-transparent"
                  labelTextSize="text-[18px]"
                  checkedColor="checked:bg-[#7591B0]"
                  focusedRingColor="focus:ring-[#7591B0]"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 md:gap-14 gap-8">
              <div>
                <Select
                  name="age_range"
                  value={form.age_range}
                  onChange={handleChange}
                  options={ageRangeOptions}
                  placeholder="Select your age range"
                  required
                  error={fieldErrors.age_range}
                  label="Age Range"
                  readOnly={true}
                  disabled={true}
                />
              </div>

              <div>
                <Select
                  name="timezone"
                  value={form.timezone}
                  onChange={handleChange}
                  options={timezoneOptions}
                  placeholder="Select your time zone"
                  required
                  error={fieldErrors.timezone}
                  label="Time Zone"
                />
              </div>
            </div>

            <div className="bg-gray-50 p-4 rounded-md">
              <p className="text-base leading-6 text-gray-600 font-inter">
                <strong className="font-bold">Privacy Note:</strong> Your
                personal information is encrypted and stored securely.
                We&apos;ll only use this information to personalize your Sprixle
                experience and, if you choose, to match you with an appropriate
                therapist.
              </p>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="flex flex-col gap-12">
            <div className="mt-10 ">
              <CheckboxGroup
                name="communication_tone"
                value={form.communication_tone}
                onChange={handleChange}
                options={communicationToneOptions}
                label="Preferred Communication Tone"
                description="How would you like Sprixle to communicate with you during your journaling experience? (Select all that apply)"
                required
                checkboxClassName="border border-[#D9D9D9] p-4 rounded-md"
                error={fieldErrors.communication_tone}
                borderColor="border-transparent"
                columns={2}
                containerPadding="p-0"
              />
            </div>

            <div>
              <RadioBox
                name="humor_preference"
                value={form.humor_preference}
                onChange={handleChange}
                options={humorPreferenceOptions}
                label="Would you like a bit of humor in Sprixle's tone, or should it stay serious?"
                // No longer required
                error={fieldErrors.humor_preference}
                columns={1}
                gap={4}
                borderColor="border-transparent"
              />
            </div>

            <div>
              <RadioBox
                name="response_depth"
                value={form.response_depth}
                onChange={handleChange}
                options={responseDepthOptions}
                label="How in-depth would you like Sprixle's responses to be?"
                // No longer required
                error={fieldErrors.response_depth}
                columns={1}
                gap={4}
                borderColor="border-transparent"
              />
            </div>

            {/* <div>
              <RadioBox
                name="communication_style"
                value={form.communication_style}
                onChange={handleChange}
                options={communicationStyleOptions}
                label="Communication Style"
                required
                error={fieldErrors.communication_style}
                columns={1}
                gap={4}
                borderColor="border-transparent"
              />
            </div>

            <div>
              <RadioBox
                name="encouragement_level"
                value={form.encouragement_level}
                onChange={handleChange}
                options={encouragementLevelOptions}
                label="Encouragement Level"
                error={fieldErrors.encouragement_level}
                columns={1}
                gap={4}
                borderColor="border-transparent"
              />
            </div> */}

            <div className="bg-[#F7F9FD] border border-[#D1DFD6] p-4 rounded-md">
              <p className="text-sm text-[#273445]">
                <strong>Personalization:</strong> These preferences help us
                tailor your experience. You can update them anytime in your
                settings.
              </p>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-8">
            <div>
              <Radio
                name="reflection_frequency"
                value={form.reflection_frequency}
                onChange={handleChange}
                options={reflectionFrequencyOptions}
                label="Reflection Frequency"
                description="How often would you like to receive prompts for deeper reflection?"
                required
                columns={3}
                error={fieldErrors.reflection_frequency}
                layout="grid"
                design="design2"
              />
            </div>

            <div>
              <CheckboxGroup
                name="reflection_style"
                value={form.reflection_style}
                onChange={handleChange}
                options={reflectionStyleOptions}
                label="What style of reflection do you prefer?"
                required
                error={fieldErrors.reflection_style}
                columns={1}
                gap="gap-3"
                checkboxClassName="border border-[#D9D9D9] p-4 rounded-md"
                borderColor="border-transparent"
                containerPadding="p-0"
              />
            </div>

            <div>
              <RadioBox
                name="reflection_approach"
                value={form.reflection_approach}
                onChange={handleChange}
                options={reflectionApproachOptions}
                label="Do you prefer open-ended questions to guide you, or direct insights and reflections from Sprixle?"
                error={fieldErrors.reflection_approach}
                columns={1}
                gap={4}
                borderColor="border-transparent"
              />
            </div>

            <div className="bg-[#F7F9FD] border border-[#D1DFD6] p-4 rounded-md">
              <p className="text-sm text-gray-600">
                <strong>Note:</strong> You can adjust your reflection style as
                you explore what works best for you. We’ll support you in
                finding the right balance for meaningful self-discovery.
              </p>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="flex flex-col gap-10">
            <div>
              <RadioBox
                name="auto_assign_track"
                value={form.auto_assign_track}
                onChange={handleChange}
                options={autoAssignTrackOptions}
                label="Would you like Sprixle to assign a journaling track for you?"
                description="If you're not sure what track to begin with, we'll match you based on your responses."
                required
                error={fieldErrors.auto_assign_track}
                columns={3}
                gap={4}
                borderColor="border-transparent"
              />
            </div>

            <div>
              <CheckboxGroup
                name="journaling_goals"
                value={form.journaling_goals}
                onChange={handleChange}
                options={journalingGoalsOptions}
                label="What are your main reasons for journaling?"
                description="Select the goals that matter most to you right now (choose at least 4)."
                required
                error={fieldErrors.journaling_goals}
                columns={2}
                labelFont="font-[500]"
              />
            </div>

            {form.journaling_goals.some((goal) => goal.includes("Other-")) && (
              <div>
                <Input
                  name="custom_goal"
                  value={form.custom_goal}
                  onChange={(e) => {
                    const { value } = e.target;
                    setForm((prev) => {
                      const currentGoals = Array.isArray(prev.journaling_goals)
                        ? prev.journaling_goals
                        : [];
                      // Remove the generic "Other-" option and add the custom value
                      const filteredGoals = currentGoals.filter(
                        (goal) => !goal.includes("Other-")
                      );
                      const newGoals = value
                        ? [...filteredGoals, `Other- ${value}`]
                        : filteredGoals;
                      return {
                        ...prev,
                        custom_goal: value,
                        journaling_goals: newGoals,
                      };
                    });
                  }}
                  label="Other"
                  placeholder="Describe custom focus that feels most relevant to you."
                  required
                  error={fieldErrors.custom_goal}
                />
              </div>
            )}

            <div>
              <RadioBox
                name="support_style"
                value={form.support_style}
                onChange={handleChange}
                options={supportStyleOptions}
                label="What style of support do you find most helpful?"
                error={fieldErrors.support_style}
                columns={1}
                gap={4}
                borderColor="border-transparent"
              />
            </div>
            <div className="bg-[#F7F9FD] border border-[#D1DFD6] p-4 rounded-md">
              <p className="text-base leading-6 text-gray-600 font-inter">
                <strong className="font-bold">Flexible Journey:</strong> Your
                path and goals can shift as you grow. We’ll adjust your
                experience to align with your progress and evolving needs.
              </p>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-4">
                <h3 className="text-[22px] leading-[22px] font-[600] text-[#252525]">
                  Professional Support
                </h3>
                <p className="text-[18px] font-[500] text-[#252525]">
                  Would you like to work with a licensed therapist alongside
                  your journaling practice?{" "}
                  <span className="text-red-500">*</span>
                </p>
              </div>

              <div>
                <ul className="flex flex-row flex-wrap gap-4 justify-between">
                  <li
                    className={`flex flex-col gap-2 justify-center items-center border rounded-lg p-4 md:w-[48%] cursor-pointer transition-all duration-200 ${
                      form.therapist_preference === "self_guided"
                        ? "border-[#7591B0] bg-white border-2"
                        : "border-[#7591B0] "
                    }`}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        therapist_preference: "self_guided",
                      }))
                    }>
                    <svg
                      width="20"
                      height="25"
                      viewBox="0 0 20 25"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M17 13C18.6569 13 20 14.3431 20 16V17C20 20.9429 16.281 25 10 25C3.71902 25 0 20.9429 0 17V16C0 14.3431 1.34315 13 3 13H17ZM17 15H3C2.44772 15 2 15.4477 2 16V17C2 19.8753 4.86431 23 10 23C15.1357 23 18 19.8753 18 17V16C18 15.4477 17.5523 15 17 15ZM10 0C13.0376 0 15.5 2.46243 15.5 5.5C15.5 8.53757 13.0376 11 10 11C6.96243 11 4.5 8.53757 4.5 5.5C4.5 2.46243 6.96243 0 10 0ZM10 2C8.067 2 6.5 3.567 6.5 5.5C6.5 7.433 8.067 9 10 9C11.933 9 13.5 7.433 13.5 5.5C13.5 3.567 11.933 2 10 2Z"
                        fill={
                          form.therapist_preference === "self_guided"
                            ? "#212121"
                            : "#212121"
                        }
                      />
                    </svg>
                    <h2 className="text-[18px] font-medium text-[#252525]">
                      Self-Guided Journey
                    </h2>
                    <p className="text-[16px] font-[400] text-[#929292] text-center">
                      Continue with journaling and AI micro-coaching support
                    </p>
                  </li>
                  <li
                    className={`flex flex-col gap-2 justify-center items-center border rounded-lg p-4 md:w-[48%] cursor-pointer transition-all duration-200 ${
                      form.therapist_preference === "therapist_partnership"
                        ? "border-[#7591B0] bg-white border-2"
                        : "border-[#7591B0] "
                    }`}
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        therapist_preference: "therapist_partnership",
                      }))
                    }>
                    <svg
                      width="20"
                      height="25"
                      viewBox="0 0 20 25"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg">
                      <path
                        d="M17 13C18.6569 13 20 14.3431 20 16V17C20 20.9429 16.281 25 10 25C3.71902 25 0 20.9429 0 17V16C0 14.3431 1.34315 13 3 13H17ZM17 15H3C2.44772 15 2 15.4477 2 16V17C2 19.8753 4.86431 23 10 23C15.1357 23 18 19.8753 18 17V16C18 15.4477 17.5523 15 17 15ZM10 0C13.0376 0 15.5 2.46243 15.5 5.5C15.5 8.53757 13.0376 11 10 11C6.96243 11 4.5 8.53757 4.5 5.5C4.5 2.46243 6.96243 0 10 0ZM10 2C8.067 2 6.5 3.567 6.5 5.5C6.5 7.433 8.067 9 10 9C11.933 9 13.5 7.433 13.5 5.5C13.5 3.567 11.933 2 10 2Z"
                        fill={
                          form.therapist_preference === "therapist_partnership"
                            ? "#212121"
                            : "#212121"
                        }
                      />
                    </svg>
                    <h2 className="text-[18px] font-medium text-[#252525]">
                      Therapist Partnership
                    </h2>
                    <p className="text-[16px] font-[400] text-[#929292] text-center">
                      Work with your licensed therapist who can access your
                      journal insights or work with a Sprixle therapist
                    </p>
                  </li>
                </ul>
                {fieldErrors.therapist_preference && (
                  <p className="text-red-500 text-sm mt-2">
                    {fieldErrors.therapist_preference}
                  </p>
                )}
              </div>
              {/* <RadioBox
                name="therapist_preference"
                value={form.therapist_preference}
                onChange={handleChange}
                options={therapistPreferenceOptions}
                label="Would you like to work with a licensed therapist alongside your journaling practice?"
                required
                error={fieldErrors.therapist_preference}
                columns={2}
                gap={4}
                borderColor="border-transparent"
              /> */}
            </div>

            {form.therapist_preference === "therapist_partnership" && (
              <>
                <div>
                  <Input
                    name="therapist_email"
                    value={form.therapist_email}
                    onChange={handleChange}
                    label="Therapist Email Address"
                    placeholder="If you have a therapist, enter email address."
                    error={fieldErrors.therapist_email}
                    labelFont="font-[500]"
                  />
                </div>

                <div className="text-[18px] leading-[25px] font-medium italic tracking-[0.02em] text-[#252525] mb-4">
                  If you do not have a Therapist and would like to be matched
                  with a Sprixle therapist. Complete information below
                </div>

                <div>
                  <div className="space-y-6">
                    <div>
                      <RadioBox
                        name="gender_preference"
                        value={form.gender_preference}
                        onChange={handleChange}
                        options={genderPreferenceOptions}
                        label="Therapist Preferences"
                        description="Gender Preference"
                        required
                        error={fieldErrors.gender_preference}
                        columns={2}
                        gap={4}
                        borderColor="border-transparent"
                        labelFont="font-[600]"
                      />
                    </div>

                    <div>
                      <CheckboxGroup
                        name="therapist_specializations"
                        value={form.therapist_specializations}
                        onChange={handleChange}
                        options={therapistSpecializationOptions}
                        label="Therapist's Specialization (select that apply)"
                        required
                        borderColor="border-transparent"
                        error={fieldErrors.therapist_specializations}
                        columns={3}
                        containerClassName="mt-3"
                        labelFont="font-[600]"
                      />
                    </div>

                    <div>
                      <RadioBox
                        name="session_frequency"
                        value={form.session_frequency}
                        onChange={handleChange}
                        options={sessionFrequencyOptions}
                        label="Session Frequency"
                        required
                        error={fieldErrors.session_frequency}
                        columns={2}
                        gap={4}
                        borderColor="border-transparent"
                        labelFont="font-[600]"
                      />
                    </div>
                  </div>
                </div>

                <div className="border border-[#D1DFD6] bg-gray-50  rounded-md">
                  <div className="flex items-start space-x-3  p-4">
                    <div className="text-xl  h-full">
                      <svg
                        width="22"
                        height="22"
                        viewBox="0 0 22 22"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M11.0003 20.1673C10.8093 20.1671 10.623 20.1072 10.4677 19.9959L7.12191 17.6061C6.05425 16.8421 5.18398 15.8346 4.58317 14.6673C3.98235 13.4999 3.66829 12.2063 3.66699 10.8934V4.05779C3.66693 3.92135 3.69733 3.78662 3.75596 3.66342C3.8146 3.54023 3.9 3.43168 4.00593 3.34569C4.11186 3.25969 4.23564 3.19844 4.36826 3.16638C4.50088 3.13432 4.63898 3.13226 4.77249 3.16037C5.75211 3.3663 6.76351 3.3695 7.7444 3.16976C8.7253 2.97002 9.65492 2.57157 10.476 1.99895C10.6298 1.89157 10.8128 1.83398 11.0003 1.83398C11.1879 1.83398 11.3709 1.89157 11.5247 1.99895C12.3457 2.57166 13.2753 2.97017 14.2562 3.16992C15.2371 3.36966 16.2486 3.36641 17.2282 3.16037C17.3617 3.13226 17.4998 3.13432 17.6324 3.16638C17.765 3.19844 17.8888 3.25969 17.9947 3.34569C18.1007 3.43168 18.186 3.54023 18.2447 3.66342C18.3033 3.78662 18.3337 3.92135 18.3337 4.05779V10.8934C18.3324 12.2063 18.0183 13.4999 17.4175 14.6673C16.8167 15.8346 15.9464 16.8421 14.8787 17.6061L11.5329 19.9959C11.3776 20.1072 11.1914 20.1671 11.0003 20.1673Z"
                          fill="#B2B1FF"
                        />
                        <path
                          d="M9.94629 13.4749C9.70319 13.4749 9.47007 13.3783 9.2982 13.2064L7.83154 11.7397C7.66456 11.5668 7.57216 11.3352 7.57425 11.0949C7.57634 10.8546 7.67275 10.6246 7.8427 10.4547C8.01266 10.2847 8.24257 10.1883 8.48292 10.1862C8.72327 10.1841 8.95482 10.2765 9.1277 10.4435L9.94629 11.2621L12.4149 8.79352C12.4994 8.70597 12.6006 8.63613 12.7124 8.58809C12.8243 8.54005 12.9445 8.51476 13.0663 8.51371C13.188 8.51265 13.3087 8.53584 13.4213 8.58193C13.534 8.62802 13.6363 8.69609 13.7224 8.78216C13.8085 8.86823 13.8765 8.97057 13.9226 9.08323C13.9687 9.19588 13.9919 9.31659 13.9908 9.4383C13.9898 9.56002 13.9645 9.6803 13.9165 9.79214C13.8684 9.90398 13.7986 10.0051 13.711 10.0897L10.5944 13.2064C10.4225 13.3783 10.1894 13.4749 9.94629 13.4749Z"
                          fill="#6563FF"
                        />
                      </svg>
                    </div>
                    <div className="bg-gray-50 rounded-md">
                      <p className="text-base leading-6 text-gray-600 font-inter font-[400]">
                        <strong className="font-bold">
                          Therapist Matching:
                        </strong>
                        Our licensed therapists are rigorously vetted and
                        specialize in digital therapeutics. Your journal entries
                        will be shared with your matched therapist only if you
                        opt in, and you’ll always have full control over your
                        data sharing settings.
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {form.therapist_preference === "self_guided" && (
              <div className="bg-[#F7F9FD] border border-[#D1DFD6] p-4 rounded-md">
                <p className="text-base leading-6 text-gray-600 font-inter">
                  <strong className="font-bold">Therapist Matching:</strong> Our
                  licensed therapists are thoroughly vetted and experienced in
                  digital therapeutics. Your journal entries will be shared with
                  your matched therapist only if you choose to do so—you always
                  have full control over your data sharing preferences.
                </p>
              </div>
            )}
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div>
              <div className="flex flex-col gap-4">
                <h3 className="text-[22px] leading-[22px] font-[600] text-[#252525]">
                  Data Sharing Preferences{" "}
                  <span className="text-red-500">*</span>
                </h3>
                <p className="text-[16px] leading-[24px] text-[#252525] font-[500]">
                  Choose how you&apos;d like your journaling data to be handled
                  and shared. All activity on Sprixle is completely anonymous.
                  Only your unique user name will be shared.
                </p>
              </div>

              <div className="space-y-4 mt-6">
                <label
                  className={`flex items-start space-x-4 p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
                    form.data_sharing === "completely_private"
                      ? "border-[#273445]"
                      : "border-gray-200 "
                  }`}>
                  <input
                    type="radio"
                    name="data_sharing"
                    value="completely_private"
                    checked={form.data_sharing === "completely_private"}
                    onChange={handleChange}
                    className="mt-1 appearance-none w-4 h-4 rounded-full border border-gray-400
                    checked:bg-[#273445] checked:border-white
                    focus:outline-none focus:ring-2 focus:ring-[#273445]
                    disabled:opacity-50 disabled:cursor-not-allowed
                    mb-3"
                  />
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="w-[25px] h-[25px]  flex items-center justify-center">
                      <svg
                        width="25"
                        height="25"
                        viewBox="0 0 18 22"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M14 8V6C14 3.23859 11.7614 1 9 1C6.23859 1 4 3.23859 4 6V8C2.34387 8.00183 1.00183 9.34387 1 11V18C1.00183 19.6561 2.34387 20.9982 4 21H14C15.6561 20.9982 16.9982 19.6561 17 18V11C16.9982 9.34387 15.6561 8.00183 14 8ZM5 6C5 3.79083 6.79083 2 9 2C11.2092 2 13 3.79083 13 6V8H5V6ZM16 18C15.9986 19.104 15.104 19.9986 14 20H4C2.896 19.9986 2.0014 19.104 2 18V11C2.0014 9.896 2.896 9.0014 4 9H14C15.104 9.0014 15.9986 9.896 16 11V18ZM9 12C8.17157 12 7.5 12.6716 7.5 13.5C7.5 14.1522 7.91876 14.7016 8.5 14.9082V16.5005C8.50018 16.7766 8.724 17.0002 9 17C9.27594 16.9998 9.50018 16.776 9.5 16.5V14.9077C10.0809 14.7007 10.4993 14.1518 10.5 13.5C10.5 12.6716 9.82843 12 9 12ZM9 14C8.72388 14 8.5 13.7761 8.5 13.5C8.5 13.2239 8.72388 13 9 13C9.27594 13.0005 9.49945 13.2241 9.5 13.5C9.5 13.7761 9.27612 14 9 14Z"
                          fill="#7591B0"
                          stroke="#7591B0"
                          strokeWidth="0.7"
                        />
                      </svg>
                    </div>

                    <div>
                      <div className="font-medium text-gray-900 text-[20px]">
                        Completely Private
                      </div>
                      <div className="text-sm text-[#929292] font-[400] mt-1">
                        Your data stays completely private. Only you can access
                        your entries. No sharing with therapists or research
                        purposes. No personal information is ever shared, and
                        you can opt out anytime.
                      </div>
                    </div>
                  </div>
                </label>

                <label
                  className={`flex items-start space-x-4 p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
                    form.data_sharing === "therapist_access_only"
                      ? "border-[#273445]"
                      : "border-gray-200 "
                  }`}>
                  <input
                    type="radio"
                    name="data_sharing"
                    value="therapist_access_only"
                    checked={form.data_sharing === "therapist_access_only"}
                    onChange={handleChange}
                    className="mt-1 appearance-none w-4 h-4 rounded-full border border-gray-400
                    checked:bg-[#273445] checked:border-white
                    focus:outline-none focus:ring-2 focus:ring-[#273445]
                    disabled:opacity-50 disabled:cursor-not-allowed
                    mb-3"
                  />
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="w-[25px] h-[25px]  flex items-center justify-center">
                      <svg
                        width="25"
                        height="25"
                        viewBox="0 0 26 18"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <path
                          fill-rule="evenodd"
                          clip-rule="evenodd"
                          d="M12.0914 9.75884H9.82978C9.63433 9.75884 9.4668 9.60527 9.4668 9.40982C9.4668 9.22833 9.63433 9.06081 9.82978 9.06081H11.9658L13.0687 7.94393C13.1245 7.88809 13.2223 7.8462 13.2921 7.8462C13.3898 7.8462 13.4736 7.88809 13.5294 7.94393L14.1856 8.60009L14.8696 7.66472C14.9255 7.59492 15.0511 7.53906 15.1489 7.53906C15.2606 7.53906 15.3583 7.59492 15.4141 7.66472L16.0982 8.61406L16.7963 7.91601C16.9359 7.79036 17.1452 7.79036 17.2848 7.91601L17.9968 8.64197L19.4488 7.17608L18.1086 5.86376L9.85771 5.93356C9.66226 5.93356 9.5366 5.78001 9.5366 5.61247C9.5366 5.41701 9.69017 5.26345 9.85771 5.26345L18.304 5.17969C18.4018 5.17969 18.4856 5.22156 18.5552 5.2774L20.2306 6.9527C20.2864 7.00856 20.3283 7.10628 20.3283 7.19004C20.3283 7.27381 20.2864 7.35758 20.2306 7.41342L18.2901 9.35399C18.1504 9.49359 17.941 9.49359 17.8015 9.35399L17.0894 8.64197L16.3496 9.39586C16.2658 9.47963 16.168 9.49359 16.0703 9.49359C15.9726 9.49359 15.8748 9.43774 15.819 9.35399L15.1768 8.46049L14.5206 9.35399C14.4648 9.43774 14.3671 9.49359 14.2693 9.49359C14.1716 9.49359 14.0739 9.4517 14.0041 9.39586L13.2921 8.69783L12.3288 9.68904C12.2729 9.74488 12.1892 9.75884 12.0914 9.75884Z"
                          fill="#7591B0"
                          stroke="#7591B0"
                          strokeWidth="0.7"
                        />
                        <path
                          fill-rule="evenodd"
                          clip-rule="evenodd"
                          d="M5.86514 12.2302C3.2405 12.2302 1.10449 10.0941 1.10449 7.46947C1.10449 4.8588 3.2405 2.72279 5.86514 2.72279C8.48978 2.72279 10.6258 4.8588 10.6258 7.46947C10.6258 10.0941 8.48978 12.2302 5.86514 12.2302ZM5.86514 3.3929C3.60348 3.3929 1.78857 5.22178 1.78857 7.46947C1.78857 9.73113 3.60348 11.5461 5.86514 11.5461C8.11283 11.5461 9.94171 9.73113 9.94171 7.46947C9.94171 5.22178 8.11283 3.3929 5.86514 3.3929ZM18.0529 17.5491C17.9972 17.5491 17.9413 17.5352 17.8855 17.5073C17.1874 17.1025 16.4196 16.5999 15.8053 16.0833C13.8228 14.4777 12.2452 12.5652 11.1423 10.3454C11.1284 10.3035 11.1005 10.2477 11.1005 10.1918V9.41001C11.1005 9.22851 11.254 9.06099 11.4495 9.06099C11.6449 9.06099 11.7985 9.22851 11.7985 9.41001V10.122C12.8316 12.2302 14.3254 14.059 16.2381 15.5528C16.7685 15.9995 17.4386 16.4463 18.0529 16.8092C18.6813 16.4463 19.3374 15.9995 19.8818 15.5528C21.7805 14.031 23.2743 12.2162 24.3074 10.122V3.4208C23.8468 3.351 23.4139 3.28119 23.0091 3.19743C21.1243 2.84841 19.4212 2.17829 18.0389 1.25687C16.6568 2.17829 14.9536 2.83445 13.0689 3.19743C12.6641 3.28119 12.2173 3.351 11.7706 3.4208V5.58473C11.7706 5.78019 11.603 5.93376 11.4215 5.93376C11.2261 5.93376 11.0725 5.78019 11.0725 5.58473V3.12762C11.0725 2.94613 11.1982 2.82048 11.3517 2.79257C11.8962 2.72277 12.4267 2.639 12.9154 2.54127C14.8001 2.19225 16.4894 1.50816 17.8017 0.586751C17.9274 0.502984 18.0808 0.502984 18.1925 0.586751C19.5188 1.50816 21.2221 2.19225 23.0929 2.54127C23.5535 2.639 24.0701 2.72277 24.6424 2.79257C24.81 2.82048 24.9357 2.97405 24.9357 3.12762V10.2058C24.9357 10.2756 24.9077 10.3035 24.8938 10.3733C23.8049 12.5791 22.2273 14.5057 20.2447 16.0972C19.6305 16.5999 18.8766 17.1304 18.1786 17.5073C18.1786 17.5492 18.1087 17.5491 18.0529 17.5491Z"
                          fill="#7591B0"
                          stroke="#7591B0"
                          strokeWidth="0.7"
                        />
                      </svg>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 text-[20px]">
                        Therapist Access Only
                      </div>
                      <div className="text-sm text-[#929292] font-[400] mt-1">
                        Share your journal insights with your matched therapist
                        only. No data used for research or product improvement.
                        No personal information is ever shared, and you can opt
                        out anytime.
                      </div>
                    </div>
                  </div>
                </label>

                <label
                  className={`flex items-start space-x-4 p-4 border rounded-lg cursor-pointer transition-all duration-200 ${
                    form.data_sharing === "anonymous_research_contribution"
                      ? "border-[#273445]"
                      : "border-gray-200 "
                  }`}>
                  <input
                    type="radio"
                    name="data_sharing"
                    value="anonymous_research_contribution"
                    checked={
                      form.data_sharing === "anonymous_research_contribution"
                    }
                    onChange={handleChange}
                    className="mt-1 appearance-none w-4 h-4 rounded-full border border-gray-400
                    checked:bg-[#273445] checked:border-white
                    focus:outline-none focus:ring-2 focus:ring-[#273445]
                    disabled:opacity-50 disabled:cursor-not-allowed
                    mb-3"
                  />
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="w-[25px] h-[25px]  flex items-center justify-center">
                      <svg
                        width="25"
                        height="25"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M15.4997 19.8543H4.49967C3.34532 19.8529 2.23867 19.3937 1.19779 18.5774C0.606172 17.7612 0.146963 16.6545 0.145508 15.5002V4.50016C0.146963 3.34581 0.606172 2.23916 1.42242 1.42291C2.23867 0.60666 3.34532 0.147451 4.49967 0.145996H15.4997C16.654 0.147451 17.7607 0.60666 18.5769 1.42291C19.3932 2.23916 19.8524 3.34581 19.8538 4.50016V15.5002C19.8524 16.6545 19.3932 17.7612 18.5769 18.5774C17.7607 19.3937 16.654 19.8529 15.4997 19.8543ZM4.49967 1.521C3.70985 1.52197 2.95265 1.83615 2.39416 2.39465C1.83567 2.95314 1.52148 3.71034 1.52051 4.50016V15.5002C1.52148 16.29 1.83567 17.0472 2.39416 17.6057C2.95265 18.1642 3.70985 18.4784 4.49967 18.4793H15.4997C16.2895 18.4784 17.0467 18.1642 17.6052 17.6057C18.1637 17.0472 18.4779 16.29 18.4788 15.5002V4.50016C18.4779 3.71034 18.1637 2.95314 17.6052 2.39465C17.0467 1.83615 16.2895 1.52197 15.4997 1.521H4.49967Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M9.99935 15.2712C9.81701 15.2712 9.64214 15.1987 9.51321 15.0698C9.38428 14.9409 9.31185 14.766 9.31185 14.5837V5.41699C9.31185 5.23466 9.38428 5.05979 9.51321 4.93086C9.64214 4.80192 9.81701 4.72949 9.99935 4.72949C10.1817 4.72949 10.3566 4.80192 10.4855 4.93086C10.6144 5.05979 10.6868 5.23466 10.6868 5.41699V14.5837C10.6868 14.766 10.6144 14.9409 10.4855 15.0698C10.3566 15.1987 10.1817 15.2712 9.99935 15.2712ZM5.41602 15.2712C5.23368 15.2712 5.05881 15.1987 4.92988 15.0698C4.80095 14.9409 4.72852 14.766 4.72852 14.5837V10.917C4.72852 10.7347 4.80095 10.5598 4.92988 10.4309C5.05881 10.3019 5.23368 10.2295 5.41602 10.2295C5.59835 10.2295 5.77322 10.3019 5.90215 10.4309C6.03108 10.5598 6.10352 10.7347 6.10352 10.917V14.5837C6.10352 14.766 6.03108 14.9409 5.90215 15.0698C5.77322 15.1987 5.59835 15.2712 5.41602 15.2712ZM14.5827 15.2712C14.4003 15.2712 14.2255 15.1987 14.0965 15.0698C13.9676 14.9409 13.8952 14.766 13.8952 14.5837V8.16699C13.8952 7.98466 13.9676 7.80979 14.0965 7.68086C14.2255 7.55193 14.4003 7.47949 14.5827 7.47949C14.765 7.47949 14.9399 7.55193 15.0688 7.68086C15.1977 7.80979 15.2702 7.98466 15.2702 8.16699V14.5837C15.2702 14.766 15.1977 14.9409 15.0688 15.0698C14.9399 15.1987 14.765 15.2712 14.5827 15.2712Z"
                          fill="#7591B0"
                        />
                      </svg>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900 text-[20px]">
                        Anonymous Research Contribution
                      </div>
                      <div className="text-sm text-[#929292] font-[400] mt-1">
                        Allow anonymous, aggregated data to help improve mental
                        health research. No personal information is ever shared,
                        and you can opt out anytime.
                      </div>
                    </div>
                  </div>
                </label>
              </div>
              {fieldErrors.data_sharing && (
                <p className="text-red-500 text-sm mt-2">
                  {fieldErrors.data_sharing}
                </p>
              )}
            </div>

            <div>
              <div className="flex flex-col gap-4">
                <h3 className="text-[22px] leading-[22px] font-[600] text-[#252525]">
                  Communication Preferences
                </h3>
              </div>

              <div className="space-y-4 mt-6">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-start  space-x-3">
                    <div className=" py-2">
                      <svg
                        width="22"
                        height="18"
                        viewBox="0 0 22 18"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M7.0625 15.75H5.75V9.1875H3.125V15.75H1.8125V7.875H7.0625V15.75ZM13.625 15.75H12.3125V5.25H9.6875V15.75H8.375V3.9375H13.625V15.75ZM20.1875 15.75H18.875V1.3125H16.25V15.75H14.9375V0H20.1875V15.75ZM0.5 15.75H21.5V17.0625H0.5V15.75Z"
                          fill="#7591B0"
                        />
                      </svg>
                    </div>

                    <div>
                      <div className=" text-[#252525] font-[500] text-[20px]">
                        Anonymous Usage Analytics
                      </div>
                      <div className="text-sm text-[#929292] font-[400] text-[18px]">
                        Help improve Sprixle by sharing anonymous usage patterns
                      </div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="anonymous_usage_analytics"
                      checked={form.anonymous_usage_analytics}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <div
                      className={`w-14 h-7 rounded-full transition-colors duration-200 ${
                        form.anonymous_usage_analytics
                          ? "bg-[#273445]"
                          : "bg-gray-300"
                      }`}>
                      <div
                        className={`w-5 h-5 bg-white rounded-full transition-transform mt-1 duration-200 transform ${
                          form.anonymous_usage_analytics
                            ? "translate-x-8"
                            : "translate-x-1"
                        }`}></div>
                    </div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-start  space-x-3">
                    <div className=" py-2">
                      <svg
                        width="23"
                        height="17"
                        viewBox="0 0 23 17"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M19.3093 16.9293H3.68963C2.75485 16.9281 1.85872 16.5562 1.19779 15.8951C0.536863 15.2341 0.165106 14.3379 0.164062 13.4031V3.52557C0.165106 2.59085 0.536884 1.69472 1.19783 1.03377C1.85878 0.372822 2.75491 0.0010436 3.68963 0H19.3093C20.244 0.00104327 21.1402 0.372801 21.8013 1.03373C22.4623 1.69466 22.8343 2.59079 22.8355 3.52557V13.4031C22.8344 14.338 22.4626 15.2343 21.8015 15.8954C21.1405 16.5564 20.2442 16.9283 19.3093 16.9293ZM3.68963 1.64286C3.19047 1.64338 2.71189 1.8419 2.35893 2.19487C2.00597 2.54783 1.80744 3.0264 1.80692 3.52557V13.4031C1.80727 13.9024 2.00572 14.3811 2.3587 14.7342C2.71168 15.0873 3.19035 15.2859 3.68963 15.2865H19.3093C19.8086 15.2859 20.2873 15.0873 20.6404 14.7343C20.9935 14.3812 21.1921 13.9024 21.1926 13.4031V3.52557C21.1919 3.02634 20.9933 2.54777 20.6402 2.19483C20.2871 1.84188 19.8085 1.64338 19.3093 1.64286H3.68963Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M11.491 10.676C10.8018 10.6828 10.1304 10.4571 9.58525 10.0353L0.800564 3.03475C0.630201 2.8989 0.520783 2.70093 0.496382 2.4844C0.47198 2.26787 0.534595 2.05052 0.67045 1.88015C0.806305 1.70979 1.00427 1.60037 1.2208 1.57597C1.43733 1.55157 1.65469 1.61418 1.82505 1.75004L10.6071 8.75058C10.8665 8.93459 11.1769 9.03305 11.495 9.03223C11.813 9.0314 12.1229 8.93133 12.3814 8.74598L21.055 1.75333C21.2245 1.6166 21.4414 1.5528 21.6579 1.57597C21.8744 1.59914 22.0729 1.70738 22.2096 1.87687C22.3463 2.04636 22.4101 2.26323 22.387 2.47975C22.3638 2.69628 22.2556 2.89474 22.0861 3.03147L13.4151 10.0241C12.8662 10.4533 12.1877 10.6832 11.491 10.676Z"
                          fill="#7591B0"
                        />
                      </svg>
                    </div>
                    <div>
                      <div className=" text-[#252525] font-[500] text-[20px]">
                        Email Updates
                      </div>
                      <div className="text-sm text-[#929292] font-[400] text-[18px]">
                        Receive occasional updates about new features and
                        wellness tips
                      </div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="email_updates"
                      checked={form.email_updates}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <div
                      className={`w-14 h-7 rounded-full transition-colors duration-200 ${
                        form.email_updates ? "bg-[#273445]" : "bg-gray-300"
                      }`}>
                      <div
                        className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 mt-1 transform ${
                          form.email_updates ? "translate-x-8" : "translate-x-1"
                        }`}></div>
                    </div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div className="flex items-start  space-x-3">
                    <div className=" py-2">
                      <svg
                        width="20"
                        height="20"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg">
                        <path
                          d="M15.4997 19.8543H4.49967C3.34532 19.8529 2.23867 19.3937 1.19779 18.5774C0.606172 17.7612 0.146963 16.6545 0.145508 15.5002V4.50016C0.146963 3.34581 0.606172 2.23916 1.42242 1.42291C2.23867 0.60666 3.34532 0.147451 4.49967 0.145996H15.4997C16.654 0.147451 17.7607 0.60666 18.5769 1.42291C19.3932 2.23916 19.8524 3.34581 19.8538 4.50016V15.5002C19.8524 16.6545 19.3932 17.7612 18.5769 18.5774C17.7607 19.3937 16.654 19.8529 15.4997 19.8543ZM4.49967 1.521C3.70985 1.52197 2.95265 1.83615 2.39416 2.39465C1.83567 2.95314 1.52148 3.71034 1.52051 4.50016V15.5002C1.52148 16.29 1.83567 17.0472 2.39416 17.6057C2.95265 18.1642 3.70985 18.4784 4.49967 18.4793H15.4997C16.2895 18.4784 17.0467 18.1642 17.6052 17.6057C18.1637 17.0472 18.4779 16.29 18.4788 15.5002V4.50016C18.4779 3.71034 18.1637 2.95314 17.6052 2.39465C17.0467 1.83615 16.2895 1.52197 15.4997 1.521H4.49967Z"
                          fill="#7591B0"
                        />
                        <path
                          d="M9.99935 15.2712C9.81701 15.2712 9.64214 15.1987 9.51321 15.0698C9.38428 14.9409 9.31185 14.766 9.31185 14.5837V5.41699C9.31185 5.23466 9.38428 5.05979 9.51321 4.93086C9.64214 4.80192 9.81701 4.72949 9.99935 4.72949C10.1817 4.72949 10.3566 4.80192 10.4855 4.93086C10.6144 5.05979 10.6868 5.23466 10.6868 5.41699V14.5837C10.6868 14.766 10.6144 14.9409 10.4855 15.0698C10.3566 15.1987 10.1817 15.2712 9.99935 15.2712ZM5.41602 15.2712C5.23368 15.2712 5.05881 15.1987 4.92988 15.0698C4.80095 14.9409 4.72852 14.766 4.72852 14.5837V10.917C4.72852 10.7347 4.80095 10.5598 4.92988 10.4309C5.05881 10.3019 5.23368 10.2295 5.41602 10.2295C5.59835 10.2295 5.77322 10.3019 5.90215 10.4309C6.03108 10.5598 6.10352 10.7347 6.10352 10.917V14.5837C6.10352 14.766 6.03108 14.9409 5.90215 15.0698C5.77322 15.1987 5.59835 15.2712 5.41602 15.2712ZM14.5827 15.2712C14.4003 15.2712 14.2255 15.1987 14.0965 15.0698C13.9676 14.9409 13.8952 14.766 13.8952 14.5837V8.16699C13.8952 7.98466 13.9676 7.80979 14.0965 7.68086C14.2255 7.55193 14.4003 7.47949 14.5827 7.47949C14.765 7.47949 14.9399 7.55193 15.0688 7.68086C15.1977 7.80979 15.2702 7.98466 15.2702 8.16699V14.5837C15.2702 14.766 15.1977 14.9409 15.0688 15.0698C14.9399 15.1987 14.765 15.2712 14.5827 15.2712Z"
                          fill="#7591B0"
                        />
                      </svg>
                    </div>
                    <div>
                      <div className=" text-[#252525] font-[500] text-[20px]">
                        Weekly Progress Reports
                      </div>
                      <div className="text-sm text-[#929292] font-[400] text-[18px]">
                        Receive weekly email summaries of your journaling
                        patterns and insights
                      </div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="weekly_progress_reports"
                      checked={form.weekly_progress_reports}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <div
                      className={`w-14 h-7 rounded-full transition-colors duration-200 ${
                        form.weekly_progress_reports
                          ? "bg-[#273445]"
                          : "bg-gray-300"
                      }`}>
                      <div
                        className={`w-5 h-5 bg-white rounded-full transition-transform duration-200 mt-1 transform ${
                          form.weekly_progress_reports
                            ? "translate-x-8"
                            : "translate-x-1"
                        }`}></div>
                    </div>
                  </label>
                </div>
              </div>
            </div>

            <div className="border border-[#D1DFD6] bg-[#F7F9FD] rounded-lg p-4">
              <label className="flex items-start space-x-3 mb-3 cursor-pointer">
                <div className="w-[19px] h-[19px]">
                  <input
                    type="radio"
                    name="consent"
                    checked={form.consent}
                    onChange={handleChange}
                    className="mt-1 w-[19px] h-[19px] rounded-[5px] border border-[#252525] accent-[#252525]"
                  />
                </div>
                <span className="text-[18px] text-[#252525] font-[600]">
                  I acknowledge and agree to the Privacy Settings{" "}
                  <span className="text-red-500">*</span>
                </span>
              </label>
              {fieldErrors.consent && (
                <p className="text-red-500 text-sm mt-1">
                  {fieldErrors.consent}
                </p>
              )}
              <div className="flex items-start space-x-3 mt-4">
                <div className="w-[20px] h-[20px]">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    className="mt-1">
                    <path
                      d="M10 19.167c-.191-.001-.377-.06-.532-.172l-3.346-2.39c-1.068-.764-1.938-1.771-2.539-2.939C2.982 12.5 2.668 11.206 2.667 9.893V4.058c-.001-.136.029-1.271.088-1.394.059-.123.144-.232.25-.318.106-.086.23-.147.362-.179.133-.032.271-.034.404-.006.98.206 1.991.209 2.972.01.98-.2 1.91-.599 2.731-1.171A1.001 1.001 0 0 1 10 0.834c.188 0 .371.058.525.166.821.573 1.751.972 2.732 1.172.98.2 1.992.197 2.972-.01.133-.028.271-.026.404.006.132.032.256.093.362.179.106.086.191.195.25.318.059.123.089 1.258.088 1.394v5.835c-.001 1.313-.315 2.607-.916 3.774-.601 1.167-1.471 2.175-2.539 2.939l-3.346 2.39c-.155.112-.341.171-.532.172z"
                      fill="#B2B1FF"
                    />
                    <path
                      d="M8.945 12.475a.667.667 0 0 1-.648-.268l-1.467-1.467a.667.667 0 0 1 .095-.95.667.667 0 0 1 .95.095l.82.819 2.469-2.469a.667.667 0 0 1 .95.95l-3.117 3.117a.667.667 0 0 1-.474.203z"
                      fill="#6563FF"
                    />
                  </svg>
                </div>
                <div>
                  <span className="text-[#1E8FFF] font-bold text-[18px]">
                    Your Privacy is Our Priority
                  </span>
                  <ul className="list-disc pl-5 mt-1 text-[16px] text-[#273445] font-[400]">
                    <li>All data is encrypted in transit and at rest</li>
                    <li>
                      You can modify these settings anytime in your account
                    </li>
                    <li>You can request data deletion at any time</li>
                    <li>
                      We never sell your personal information to third parties
                    </li>
                    <li>
                      Therapist access requires explicit consent and can be
                      revoked
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  if (checkingSubmission) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <span className="text-gray-600">Loading...</span>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-white">
        <div className="text-center">
          <div className="text-green-600 text-6xl mb-4">✓</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Thank you!</h2>
          <p className="text-gray-600">
            Your intake form has been submitted successfully.
          </p>
          <p className="text-gray-500 text-sm mt-2">
            Redirecting to dashboard...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-8">
      <div className="max-w-[1072px] mx-auto px-4 py-8" ref={formRef}>
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome to Sprixle
          </h1>
          <p className="text-lg text-gray-600">
            Let&apos;s create your personalized journaling experience.
          </p>
        </div>

        {/* Progress Bar */}
        <Stepper steps={steps} currentStep={currentStep} />

        {/* Form Content */}
        <div className="bg-white rounded-xl p-9.5 border border-[#D9D9D9]">
          <div className=" mb-8 gap-2 flex flex-col  items-center justify-center">
            <h2 className="font-semibold text-[26px] leading-[1.3] tracking-[-0.03em] text-center text-gray-900">
              {steps[currentStep - 1].title}
            </h2>
            <p className="font-medium text-[18px] leading-[1.6] tracking-[-0.03em] text-center text-gray-600">
              {steps[currentStep - 1].description}
            </p>
          </div>

          {stepError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700">{stepError}</p>
            </div>
          )}

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700">{error}</p>
            </div>
          )}

          {renderStepContent()}
        </div>
        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <button
            type="button"
            onClick={prevStep}
            disabled={currentStep === 1}
            className={`px-6 py-2 cursor-pointer rounded-md font-medium ${
              currentStep === 1
                ? "bg-[#FFFFFF] border border-[#D9D9D9] text-[#7591B0] cursor-not-allowed"
                : "bg-[#FFFFFF] border border-[#D9D9D9] text-[#7591B0] "
            }`}>
            Previous
          </button>

          {currentStep < 6 ? (
            <button
              type="button"
              onClick={nextStep}
              disabled={loading || checkingUsername}
              className="px-6 py-2 cursor-pointer bg-[#7591B0] text-white rounded-md font-medium hover:bg-[#7591B0] disabled:opacity-50">
              {checkingUsername ? "Checking..." : "Next Section"}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading}
              className="px-6 py-2 bg-[#7591B0] text-white rounded-md font-medium hover:bg-[#7591B0] disabled:opacity-50">
              {loading ? "Submitting..." : "Submit Application"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
