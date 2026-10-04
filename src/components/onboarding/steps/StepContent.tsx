import React from 'react';
import { StepProps } from './types';
import {
  StepLogin,
  StepPhone,
  StepEmail,
  StepOtp,
  StepOAuth,
} from './auth';
import {
  StepName,
  StepGender,
  StepPriorities,
  StepDob,
  StepHeight,
  StepCity,
  StepReligion,
  StepCaste,
  StepCommunity,
  StepHoroscope,
  StepBirthDetails,
  StepMotherTongue,
  StepEducation,
  StepProfession,
  StepIncome,
  StepFamilyType,
  StepDiet,
} from './basics';
import {
  StepPrefsIntro,
  StepPrefAge,
  StepPrefCity,
  StepPrefEducation,
  StepPrefCareer,
  StepPrefReligion,
  StepPrefCommunity,
  StepPrefDiet,
  StepPrefMarital,
  StepPrefChildren,
  StepPrefIncome,
  StepConnect,
} from './preferences';
import {
  StepBasicsDone,
  StepPhotos,
  StepVerifyIntro,
  StepVerifyScan,
  StepVerifyDone,
  StepFeedIntro,
} from './verification';

export function StepContent({ step, data, set, next, jump, router }: StepProps) {
  const prefs = data.partnerPrefs || {};

  switch (step) {
    case 'login':
      return <StepLogin set={set} jump={jump} />;

    case 'phone':
      return <StepPhone initialPhone={data.phone} next={next} />;

    case 'email':
      return <StepEmail initialEmail={data.email} next={next} />;

    case 'otp':
      return <StepOtp data={data} next={next} />;

    case 'oauth':
      return <StepOAuth data={data} next={next} />;

    case 'name':
      return <StepName initialName={data.firstName} next={next} />;

    case 'gender':
      return <StepGender gender={data.gender} next={next} />;

    case 'priorities':
      return <StepPriorities initialPriorities={data.priorities} next={next} />;

    case 'dob':
      return <StepDob initialDob={data.dob} next={next} />;

    case 'height':
      return <StepHeight initialCm={data.heightCm} next={next} />;

    case 'city':
      return <StepCity city={data.city} next={next} />;

    case 'religion':
      return <StepReligion religion={data.religion} next={next} />;

    case 'caste':
      return <StepCaste casteImportance={data.casteImportance} next={next} />;

    case 'community':
      return <StepCommunity community={data.community} next={next} />;

    case 'horoscope':
      return <StepHoroscope horoscopeImportance={data.horoscopeImportance} next={next} />;

    case 'birthDetails':
      return <StepBirthDetails data={data} next={next} />;

    case 'motherTongue':
      return <StepMotherTongue motherTongue={data.motherTongue} next={next} />;

    case 'education':
      return <StepEducation education={data.education} next={next} />;

    case 'profession':
      return <StepProfession initialProfession={data.profession} next={next} />;

    case 'income':
      return <StepIncome income={data.income} next={next} />;

    case 'familyType':
      return <StepFamilyType familyType={data.familyType} next={next} />;

    case 'diet':
      return <StepDiet diet={data.diet} next={next} />;

    case 'prefsIntro':
      return <StepPrefsIntro next={next} />;

    case 'prefAge':
      return <StepPrefAge prefs={prefs} next={next} />;

    case 'prefCity':
      return <StepPrefCity prefs={prefs} next={next} />;

    case 'prefEducation':
      return <StepPrefEducation prefs={prefs} next={next} />;

    case 'prefCareer':
      return <StepPrefCareer prefs={prefs} next={next} />;

    case 'prefReligion':
      return <StepPrefReligion prefs={prefs} next={next} />;

    case 'prefCommunity':
      return <StepPrefCommunity prefs={prefs} next={next} />;

    case 'prefDiet':
      return <StepPrefDiet prefs={prefs} next={next} />;

    case 'prefMarital':
      return <StepPrefMarital prefs={prefs} next={next} />;

    case 'prefChildren':
      return <StepPrefChildren prefs={prefs} next={next} />;

    case 'prefIncome':
      return <StepPrefIncome prefs={prefs} next={next} />;

    case 'connect':
      return <StepConnect data={data} prefs={prefs} next={next} />;

    case 'basicsDone':
      return <StepBasicsDone data={data} next={next} />;

    case 'photos':
      return <StepPhotos initialPhotos={data.photos} next={next} />;

    case 'verifyIntro':
      return <StepVerifyIntro jump={jump} />;

    case 'verifyScan':
      return <StepVerifyScan set={set} jump={jump} />;

    case 'verifyDone':
      return <StepVerifyDone jump={jump} />;

    case 'feedIntro':
      return <StepFeedIntro data={data} router={router} />;

    default:
      return null;
  }
}

