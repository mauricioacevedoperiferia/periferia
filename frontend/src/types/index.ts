export interface User {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  alias: string;
  birthDate: string;
  createdAt: string;
}

export interface Publication {
  id: string;
  message: string;
  publicationDate: string;
  userId: string;
  user: User;
  likesCount: number;
  userHasLiked: boolean;
}

export interface LoginResponse {
  access_token: string;
  user: User;
}

export interface LikeResponse {
  action: string;
  totalLikes: number;
}

export interface LikeUpdate {
  publicationId: string;
  totalLikes: number;
  action: string;
  userId: string;
}
