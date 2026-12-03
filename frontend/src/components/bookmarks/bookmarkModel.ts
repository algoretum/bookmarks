
export interface BookmarkModel{
  created: string,
  description : string;
  id : string;
  public: boolean;
  tags: string[];
  title: string;
  url : string;
  user : string;
}

export interface BookmarkArrayModel{
    all_bookmarks:BookmarkModel[],
	 message: string
}

