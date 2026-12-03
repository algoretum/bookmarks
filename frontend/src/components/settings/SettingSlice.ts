import { createSlice, createAsyncThunk, PayloadAction , createSelector} from "@reduxjs/toolkit";
import type { RootState } from '../../store'

interface SettingState {
	pageSize: number,

    //
    // true -> start with highest,newest
    orderDecrease: boolean,

	tags:string
};

//export interface SettingState {
 //   settings: SettingInfo;
//}

const initialState: SettingState = {
	pageSize: 50, orderDecrease: true, tags:''
};

const settingSlice = createSlice( {
	initialState,
	name: "settings",
	reducers: {
		setUser( state, action: PayloadAction< SettingState >) {
			state = action.payload;
		},

		clearSettings( state ) {
			state = initialState; 
		},

		setDirection( state, action: PayloadAction< SettingState> ) {
			state.orderDecrease = action.payload.orderDecrease;
		},

		setPageSize( state, action: PayloadAction< SettingState> ) {
			console.log( "Slice : New pagesize : " , action.payload.pageSize);
			state.pageSize = action.payload.pageSize;
		}

	},
});

export const {setUser, setDirection, setPageSize, clearSettings } = settingSlice.actions
export default settingSlice.reducer;
