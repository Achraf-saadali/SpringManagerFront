




export function ModiyUser({roleToModify,name,email,password ,codes })
{
         const  code = roleToModify === 'CLIENT'?"Code Client":"Code Comptable";
         const jsonCode = roleToModify === 'CLIENT'?"clientCode":"comptableCode";
         const[userEmail , setUserEmail] = useState(email);
         const[userName , setUserName] = useState(name); 
         const[userPassword ,SetUserPassword ] = useState(password); 
         const[codeCredentials , SetCode] = useState(codes);
         const[statu , setStatus] = useState(0);
         const[messages  , setMessage] = useState('');
         const generateCode = () =>{

        let value = roleToModify === 'CLIENT'?'Cl-' :'Co-';
        const number = generateUniqueNumber(1000,99999);
        value += number ;
        SetCode(value);
        console.log("roletocreate",roleToModify);
       



     }

    return(
        <>
                <label htmlFor="userName">Username :</label>
        <input type="text"  id="userName" name="userName" value={userName} onChange={(e)=>setUserName(e.target.value)}/> <br /><br />
         <label htmlFor="userEmail">Email :</label>
        <input type="email"  id="userEmail" name="userEmail"  value={userEmail} onChange={(e)=>setUserEmail(e.target.value)}  /> <br /><br />
         <label htmlFor="userPassword">Password</label>
        <input type="password"  id="userPassword" name="userPassword" value={userPassword} onChange={(e)=>SetUserPassword(e.target.value)} /> <br /><br />
         <label htmlFor={code}>{code} :</label>
        <input type="text"  id={code} name={code} readOnly  onChange={(e)=>SetCode(e.target.value)} value={codeCredentials}  /> <button onClick={generateCode}>Generate Code</button>  <br /><br />
          <button type="button" onClick={()=>modify()}>modify</button>

         {
            messages !== '' && 
            <div>{messages}</div>
         }
    
        
        </>
    );

}