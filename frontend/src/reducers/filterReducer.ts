
interface filterAction {
  filter : string;
  type : string;
};


const filterReducer = (state = '', action : filterAction ) => {
    //console.log(action)
    switch (action.type) {
      case 'SET_FILTER':
        return action.filter
      default:
        return state
    }
  }
  
  export const filterChange = (filter : string ) => {
    return {
      type: 'SET_FILTER',
      filter,
    }
  }
  
  export default filterReducer