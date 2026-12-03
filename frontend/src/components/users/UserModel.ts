
export interface UserModel {
  name: string,
  username : string;
  id : string;
  bookmarks: string[];
  password: string;
};

export interface UserUpdateModel {
  name: string,
  username : string;
  id : string;
  bookmarks: string[];
  password: string;
  newpassword: string;
};

export interface UserLogin {
	username : string,
	password: string,
};

export interface UserInfo {
  name: string,
	username : string,
	token: string,
}
