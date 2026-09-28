import {
  usersApi,
  UserProfileResponseData,
  UpdateProfileRequest,
  UpdatePreferencesRequest,
  PhotoUploadUrlResponseData,
  FaceVerifyResponseData,
} from '../services/api';

export async function fetchMyProfile(): Promise<UserProfileResponseData> {
  const res = await usersApi.getMyProfile();
  return res.data;
}

export async function updateMyProfile(data: UpdateProfileRequest): Promise<UserProfileResponseData> {
  const res = await usersApi.updateMyProfile(data);
  return res.data;
}

export async function updateMyPreferences(data: UpdatePreferencesRequest): Promise<UserProfileResponseData> {
  const res = await usersApi.updatePartnerPreferences(data);
  return res.data;
}

export async function fetchPhotoUploadUrl(
  fileName = 'photo.jpg',
  contentType = 'image/jpeg'
): Promise<PhotoUploadUrlResponseData> {
  const res = await usersApi.getPhotoUploadUrl({ fileName, contentType });
  return res.data;
}

export async function submitFaceVerification(photoUrl: string): Promise<FaceVerifyResponseData> {
  const res = await usersApi.verifyFace(photoUrl);
  return res.data;
}
