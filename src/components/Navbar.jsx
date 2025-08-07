import { NavLink, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

const NavElement = ({color,  element, highlightNavElement, setHighlightNavElement}) => {
    let navigate = useNavigate();
    const fetchData = () => {
        fetch("https://workasana-backend-sigma.vercel.app/user/details", {
            headers: {
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
        })
        .then(async(response) => {
            let data = await response.json();
            if (! response.ok) {
                if (response.status === 403 || response.status === 401) {
                    throw new Error(data.message); 
                } 
            }
            return data;
        })
        .then((responseData) => {
            navigate(`/${element}`);
            console.log(responseData);
            console.log(element)
        })
        .catch((error) => {
            console.log(error.message);
            navigate("/");
            alert("Please login to your account");
        })
    }

    return (
        <li className="nav-item my-2"
        style={{backgroundColor: color }} 
        onMouseEnter={() => setHighlightNavElement(element)}
        onMouseLeave={() => setHighlightNavElement("")}
        >
            <NavLink className="nav-link fs-5 fw-medium" style={{ color: "black"}} onClick={fetchData}>
                {element === "Dashboard" && <i className="bi bi-building"></i>}
                {element === "Projects" && <i className="bi bi-card-list"></i>}
                {element === "Team" && <i className="bi bi-people"></i>}
                {element === "Report" && <i className="bi bi-bar-chart"></i>}
                {element === "Tasks" && <i className="bi bi-card-checklist"></i>}
                {element === "Settings" && <i className="bi bi-gear"></i>} {element}
            </NavLink>
        </li>
    )
}

const Navbar = () => {
    const [highlightNavElement, setHighlightNavElement] = useState("");
    const navElements = ["Dashboard", "Projects", "Tasks", "Team", "Report", "Settings"];
    return (
    <div className="container">
        <ul className="nav flex-column">
            {navElements.map((ele) => {
                return (
                    <div key={ele}>
                     {highlightNavElement === ele ? <NavElement 
                     color="lightblue" 
                     element={ele} 
                     highlightNavElement={highlightNavElement} 
                     setHighlightNavElement={setHighlightNavElement}/> : <NavElement 
                     color=""
                     element={ele}
                     highlightNavElement={highlightNavElement}
                     setHighlightNavElement={setHighlightNavElement}
                     />}
                    </div>
                )
            })}   
        </ul>
    </div>
    )
}

export default Navbar