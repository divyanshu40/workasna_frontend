import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";

const Header = ({setDisplayLoginPage, setDisplaySignUpPage}) => {
    const [user, setUser] = useState(null);
    const [isLogin, setIsLogin] = useState(true);
    const navigate = useNavigate();
    let token = JSON.parse(localStorage.getItem("token"));

    useEffect(() => {
       async function fetchData() {
        if (! token) {
            setIsLogin(false);
            return
        }
       try {
         let response = await fetch("https://workasana-backend-sigma.vercel.app/user/details", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });
        let responseData = await response.json();
        if (! response.ok) {
            setIsLogin(false);
            navigate("/");
            return;
        }
        setIsLogin(true);
        setUser(responseData);
       } catch(error) {
        console.log('Error: ', error);
       }
       }
       fetchData();
    }, [token]);

    return (
        <header>
            <div className="row">
                <div className="col">
                    <div className="card">
                        <div className="card-body">
                            <div className="d-flex justify-content-between">
                                <Link to="/" className="fs-2 fw-medium ms-4 link-offset-2 link-underline link-underline-opacity-0" onClick={() => {
                                    setDisplayLoginPage(false);
                                    setDisplaySignUpPage(false)
                                }}>Workasana</Link>
                                 {! isLogin ? <div>
                                <button className="btn btn-primary" onClick={() => {
                                     setDisplaySignUpPage(true);
                                     setDisplayLoginPage(false);
                                }}>Sign Up</button>
                                <button className="btn btn-primary ms-4" onClick={() =>{
                                     setDisplayLoginPage(true);
                                     setDisplaySignUpPage(false);
                                }}>Login</button>
                                </div> : <div className="dropdown">
                                      <button className="dropdown-toggle btn btn-light" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                                         <i className="bi bi-person" style={{ fontSize: "30px" , cursor: "pointer"}}></i>
                                      </button>
                                      <ul className="dropdown-menu">
                                        <li>
                                            <Link className="dropdown-item">Account Details</Link>
                                        </li>
                                        <li>
                                            <Link className="dropdown-item" onClick={() => {
                                                localStorage.removeItem("token");
                                                navigate("/");
                                            }}>Log Out</Link>
                                        </li>
                                      </ul>
                                    </div>}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    )
}

export default Header