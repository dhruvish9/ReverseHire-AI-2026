import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentStep: 1,
  profile_data: {
    title: '',
    bio: '',
    phone: '',
    dob: '',
    gender: '',
    country: '',
    state: '',
    city: '',
    linkedin_url: '',
    desired_job_role: '',
    preferred_domain: '',
    experience_level: '',
    employment_type: '',
    work_model: '',
    salary_expectation: '',
    notice_period: '',
    open_to_work: true,
  },
  educations: [],
  projects: [],
  certifications: [],
  skills: [],
};

const onboardingSlice = createSlice({
  name: 'onboarding',
  initialState,
  reducers: {
    setStep: (state, action) => {
      state.currentStep = action.payload;
    },
    updateProfileData: (state, action) => {
      state.profile_data = { ...state.profile_data, ...action.payload };
    },
    updateSkills: (state, action) => {
      state.skills = action.payload;
    },
    setEducations: (state, action) => {
      state.educations = action.payload;
    },
    setProjects: (state, action) => {
      state.projects = action.payload;
    },
    setCertifications: (state, action) => {
      state.certifications = action.payload;
    },
    loadStateFromBackend: (state, action) => {
      const { step, profile, educations, projects, certifications } = action.payload;
      if (step) state.currentStep = step;
      if (profile) state.profile_data = { ...state.profile_data, ...profile };
      if (educations) state.educations = educations;
      if (projects) state.projects = projects;
      if (certifications) state.certifications = certifications;
      if (profile?.skills) state.skills = profile.skills;
    }
  },
});

export const {
  setStep,
  updateProfileData,
  updateSkills,
  setEducations,
  setProjects,
  setCertifications,
  loadStateFromBackend
} = onboardingSlice.actions;

export default onboardingSlice.reducer;
