import React, { useEffect, useState } from "react";

const usePageTitle = (title:string) => {
  const [pagetitle, setPageTitle] = useState(title);
  useEffect(() => {
    document.title = pagetitle;  }, [pagetitle]);

  return [pagetitle, setPageTitle];
};

export {usePageTitle};
