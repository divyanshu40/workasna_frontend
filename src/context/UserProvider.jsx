import { useState, useEffect, createContext } from "react";
import { useNavigate } from "react-router-dom";

const UserContext = createContext();

const UserProvider = ({children}) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        async function fetchData() {
            setLoading(true)
            try {
                let response = await fetch("https://workasana-backend-sigma.vercel.app/user/details", {
                headers: {
                    "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
                }
            });
            let responseData = await response.json();
            if (! response.ok) {
                if (response.status === 403) {
                    alert("Please login to your account");
                    navigate("/");
                    return;
                } else {
                    setError(responseData);
                    setUser(null);
                    setLoading(false);
                    return;
                }
            }
            setUser(responseData);
            setLoading(false);
            setError(null);
            } catch(error) {
                console.log('Error: ', error);
            }
        }
        fetchData();
    }, []);

    return (
        <UserContext.Provider value={{
            user,
            setUser,
            error,
            setError,
            loading,
            setLoading
        }}>
            {children}
        </UserContext.Provider>
    )
}

export default UserProvider;
export { UserContext };