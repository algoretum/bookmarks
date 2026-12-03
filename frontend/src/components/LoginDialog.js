import React from 'react'
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import { Button } from '@mui/material'
import { useAppDispatch } from "../hooks";
import Util from '../util'
import { useLoginMutation } from './auth/authApiSlice'

import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import IconButton from '@mui/material/IconButton';


export default function LoginDialog(props) {

	const [login, { isLoading }] = useLoginMutation()

	const [email,setEmail] = React.useState('')
	const [password, setPassword] = React.useState('')
	const [showPassword, setShowPassword] = React.useState(false);

	const dispatch = useAppDispatch();
	//const { data, refetch  } = useGetBookmarksQuery()

	const handleClickShowPassword = () => setShowPassword((show) => !show);

	const handleClickLogin = async (event) => {
		event.preventDefault()

		try {
			props.setOpen(false);

			const userData = await login({ username:email, password:password }).unwrap()

			Util.setCookie("bookmarkAppUser",JSON.stringify(userData),1 );
			console.log( userData )
			props.refetch();
		} catch (exception) {
			alert('Wrong credentials')
			console.log('Wrong credentials')
		}
	}

	return (  

		<Dialog open={props.open} onClose={props.handleClose}>
			<DialogTitle>Login</DialogTitle>
			<DialogContent>
				<DialogContentText>
					Please enter your email address and password
				</DialogContentText>
				<TextField
					autoFocus
					margin="dense"
					id="email"
					name="email"
					label="Email Address"
					type="email"
					fullWidth
					required
					variant="standard"
					onChange={(e) => setEmail( e.target.value )}
				/>
				<TextField
					margin="dense"
					id="password"
					label="Password"
					type={showPassword ? 'text' : 'password'}
					fullWidth
					required
					variant="standard"
					onChange={(e) => setPassword( e.target.value )}
					InputProps={{
						endAdornment: (
						  <InputAdornment position="end">
							<IconButton
								aria-label="toggle password visibility"
								onClick={handleClickShowPassword}
								edge="end"
								>
								{showPassword ? <Visibility /> : <VisibilityOff />}
							</IconButton>
						  </InputAdornment>
						),
					  }}

				/>
			
			</DialogContent>

			<DialogActions>
				<Button onClick={ props.handleClose }>Cancel</Button>
				<Button onClick={ handleClickLogin}>Login</Button>
			</DialogActions>
		</Dialog>
	)
}
