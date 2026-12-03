
export default interface SettingsModel {
    pageSize : number;

    // true if order should be highest to lowest or newest to oldest
    orderDecreasing: boolean;
    mode : number; // 0=browser, 1=light, 2=dark
  };
    
