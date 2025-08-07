import { Link, useNavigate } from "react-router-dom"
import Navbar from "./components/Navbar"
import { useEffect, useState } from "react"
import Header from "./components/Header"

const HomePageComponent = () => {
  return (
    <div>
      <div className="row">
        <div className="col-md-2 py-5">
          <Navbar/>
        </div>
        <div className="col bg-dark">
          <div className="container">
            <div className="mt-5 text-center">
              <h4 className="display-5 fw-medium text-light">Where teams coordinate and work together</h4>
              <br/>
              <p className="fs-3 fw-medium text-light">See how your work connects to goals while working alongside people who understands your business</p>
              <img src="https://i.ibb.co/cKd0KtnZ/workasana-home-page.jpg" style={{ width: "1000px", height: "600px"}} className="img-fluid"/>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const SignupPageComponent = ({displaySignupPage, setDisplaySignUpPage, setDisplayLoginPage, setLoading, setMessage, setError}) => {
  const [userData, setUserData] = useState({ projects: [], tasks: [] });

  const dataHandler = (event) => {
    setUserData((prevData) => ({...prevData, [event.target.name]: event.target.value }));
  }

  const formHandler = async (event) => {
    event.preventDefault();
    setLoading(true);
    fetch("https://workasana-backend-sigma.vercel.app/signup", {
      method: "POST",
      body: JSON.stringify(userData),
      headers: {
        "Content-Type": "application/json"
      }
    })
    .then(async (response) => {
      if (! response.ok) {
        let errorData = await response.json();
        if (response.status === 400) {
          throw new Error(errorData.message);
        } else if (response.status === 500) {
          throw new Error(errorData.error);
        }
      }
      return response.json();
    })
    .then((responseData) => {
      console.log(responseData);
      setError(null);
      setMessage("User account created successfully");
      setDisplayLoginPage(true);
      setDisplaySignUpPage(false);
      setTimeout(() => {
        setMessage("");
      }, 5000);
    })
    .catch((error) => {
      setError(error);
    })
    .finally(() => {
      setLoading(false);
    })
  }

  return (
    <div className="bg-dark">
      <div className="row d-flex justify-content-center">
        <div className="col-md-6 py-5">
          <div className="card">
            <div className="card-body">
              <h4 className="display-5 fw-normal text-center">Sign Up</h4>
              <p className="fs-4 fw-medium text-center">Create a new user account to create new projects and tasks</p>
              <form onSubmit={formHandler}>
                <div className="mt-2">
                  <label className="form-label fs-5 fw-medium">Name:</label>
                  <input
                  type="text"
                  className="form-control border-black"
                  name="name"
                  placeholder="Enter you name"
                  onChange={dataHandler}
                  />
                </div>
                <div className="mt-4">
                  <label className="form-label fs-5 fw-medium">Email:</label>
                  <input
                  type="text"
                  className="form-control border-black"
                  name="email"
                  placeholder="Enter your email id"
                  onChange={dataHandler}
                  />
                </div>
                <div className="mt-4">
                  <label className="form-label fs-5 fw-medium">Phone Number:</label>
                  <input
                  type="text"
                  className="form-control border-black"
                  name="phone"
                  placeholder="Enter your phone number"
                  onChange={dataHandler}
                  />
                </div>
                <div className="mt-4">
                  <label className="form-label fs-5 fw-medium">Username:</label>
                  <input
                  type="text"
                  className="form-control border-black"
                  name="username"
                  placeholder="Enter your username"
                  onChange={dataHandler}
                  />
                </div>
                <div className="mt-4">
                  <label className="form-label fs-5 fw-medium">Password:</label>
                  <input
                  type="text"
                  className="form-control border-black"
                  name="password"
                  placeholder="Enter your password"
                  onChange={dataHandler}
                  />
                  <div className="py-4 text-center">
                    <button type="submit" className="btn btn-primary">Sign Up</button>
                    <button className="btn btn-secondary ms-4" onClick={(event) => {event.preventDefault; setDisplaySignUpPage(false)}}>Cancel</button>
                  </div>
                </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
  )
}

const LoginPageComponent = ({setLoading, setError, setUser, user}) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const naviagte = useNavigate();

  const loginHandler = async () => {
    setLoading(true);
    setError(null);
    try {
      let loginResponse = await fetch("https://workasana-backend-sigma.vercel.app/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
        headers: {
          "Content-Type": "application/json"
        }
      });
      let loginResponseData = await loginResponse.json();
      if (!loginResponse.ok) {
        setError(loginResponseData);
        setLoading(false);
        return;
      }
      localStorage.setItem("token", JSON.stringify(loginResponseData.token))
      let response = await fetch("https://workasana-backend-sigma.vercel.app/user/details", {
        headers: {
          "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
        }
      });
      let responseData = await response.json();
      if (! response.ok) {
        setError(responseData);
        setLoading(false);
        return;
      }
      setLoading(false);
      naviagte("/Dashboard");
    } catch(error) {
      console.log('Error: ', error)
    }
  }

  return (
  <div className="bg-dark py-5">
    <div className="row d-flex justify-content-center">
      <div className="col-md-4 py-4">
        <div className="card">
          <div className="card-body text-center">
            <h4 className="display-5 fw-normal">Login</h4>
            <br/>
            <div className="mt-4">
              <label className="form-label fs-5 fw-medium">Username:</label>
              <input
              type="text"
              className="form-control border-black"
              placeholder="Enter your username"
              onChange={(event) => setUsername(event.target.value)}
              />
            </div>
            <br/>
            <div className="mt-4">
              <label className="form-label fs-5 fw-medium">Password:</label>
              <input
              type="text"
              className="form-control border-black"
              placeholder="Enter your password"
              onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            <div className="py-4">
              <button className="btn btn-primary" onClick={loginHandler}>Login</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  )
}

const DisplayHomePageComponents = ({user, setUser}) => {
  const [displaySignupPage, setDisplaySignUpPage] = useState(false);
  const [displayLoginPage, setDisplayLoginPage] = useState(false);
  const[message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null)

  return (
    <div>
      <Header setDisplayLoginPage={setDisplayLoginPage} setDisplaySignUpPage={setDisplaySignUpPage}/>
      <div className="row d-flex justify-content-center">
        <div className="col-md-4">
          {loading && <div className="spinner-border text-primary position-fixed top-50 start-50"></div>}
          {error && <p className="fs-5 fw-medium mt-4 text-center" style={{ color: "red"}}>{error.message}</p>}
          {message && <div className="row">
               <div className="col py-4">
                <div className="card">
                  <div className="card-body text-center">
                    <p className="fs-5 fw-medium" style={{ color: "green"}}>{message}</p>
                  </div>
                </div>
               </div>
            </div>}
        </div>
      </div>
      { ( !displaySignupPage && ! displayLoginPage) && <HomePageComponent 
      displaySignupPage={displaySignupPage} 
      setDisplaySignUpPage={setDisplaySignUpPage}
      displayLoginPage={setDisplayLoginPage}
      setDisplayLoginPage={setDisplayLoginPage}/>}

      { (displaySignupPage && !loading) && <SignupPageComponent 
      displaySignupPage={displaySignupPage} 
      setDisplaySignUpPage={setDisplaySignUpPage}
      setDisplayLoginPage={setDisplayLoginPage}
      setLoading={setLoading}
      setMessage={setMessage}
      setError={setError}/>}

      {(displayLoginPage && !loading) && <LoginPageComponent
      setError={setError}
      setLoading={setLoading}
      user={user}
      setUser={setUser}/>}
    </div>
  )
}

const App = () => {
  const [user, setUser] = useState(null);
  const [displayHomePage, setDisplayHomePage] = useState(false);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    async function fetchData() {
      setLoading(true);
    let token = JSON.parse(localStorage.getItem("token"));
    if (! token) {
      setDisplayHomePage(true);
      setLoading(false);
      return;
    }
    try {
      let response = await fetch("https://workasana-backend-sigma.vercel.app/user/details", {
        headers: {
          "Authorization": `Bearer ${token}`
        }
      })
      if (! response.ok) {
        setDisplayHomePage(true);
        setLoading(false);
        return;
      }
      let responseData = await response.json();
      setDisplayHomePage(true);
      setLoading(false);
    } catch(error) {
      console.log("Error: ", error);
    }
    }
    fetchData();
  }, []);
  return (
    <div>
      {loading && <div className="spinner-border text-primary position-fixed top-50 start-50"></div>}
      {(displayHomePage && !loading) && <DisplayHomePageComponents user={user} setUser={setUser}/>}
    </div>
  )
}

export default App
