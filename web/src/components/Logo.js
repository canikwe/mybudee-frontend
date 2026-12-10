import React from 'react'
import logo from '../helper/images/undraw_Waiting__for_you_ldha.svg'

const Logo = () => {
    return (
        <img src={logo.src} alt='logo' style={{ width: '100%'}}/>
        // <img src='./images/undraw_Waiting__for_you_ldha.png' alt='logo' style={{borderRight: 'solid', height: '60%', width: '60%'}}/>
    )
}

export default Logo