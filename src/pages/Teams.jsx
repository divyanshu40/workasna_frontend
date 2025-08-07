import { useState, useContext, createContext } from "react";
import { UserContext } from "../context/UserProvider";
import UserProvider from "../context/UserProvider";
import Header from "../components/Header";
import Navbar from "../components/Navbar";
import { Link } from "react-router-dom";
import AddTeamFormPage from "../components/AddTeam";

const TeamPageContext = createContext()

const CardComponent = ({team}) => {
    const [backgroundColor, setBackgroundColor] = useState("");

    return (
        <Link to={`/teamDetails/${team._id}`} className="link-offset-2 link-underline link-underline-opacity-0" onMouseEnter={() => setBackgroundColor("lightblue")} onMouseLeave={() => setBackgroundColor("")}>
            <div className="card" style={{ backgroundColor: backgroundColor }}>
                <div className="card-body">
                    <p className="fs-3 fw-medium">{team.name}</p>
                    <p className="fs-5 fw-medium">{team.description}</p>
                </div>
            </div>
        </Link>
    )
}
const DisplayTeams = () => {
    const { user } = useContext(UserContext);

    return (
        <div className="row g-4">
            {user?.teams?.map((team) => {
                return (
                    <div className="col-md-4" key={team._id}>
                       <CardComponent team={team}/>
                    </div>
                )
            })}
        </div>
    )
}

const TeamPage = ({children}) => {
    const { setDisplayAddTeamForm } = useContext(TeamPageContext);
    const { loading, user } = useContext(UserContext);

    return (
        <div>
            <Header/>
            <div className="row">
                <div className="col-md-2">
                    <Navbar/>
                </div>
                <div className="col bg-dark py-5">
                    <div className="container">
                        <div className="d-flex justify-content-between">
                            <p className="fs-3 fw-medium text-light">My Teams</p>
                            <div><button className="btn btn-primary" onClick={() => setDisplayAddTeamForm(true)}>+ Add Team</button></div>
                        </div>
                        {loading && <div className="spinner-border text-primary position-fixed top-50 start-50"></div>}
                        { (!loading && user?.teams.length === 0 ) && <p className="fs-4 fw-medium text-light text-center">No teams found</p>}
                        {!loading && children}
                    </div>
                </div>
            </div>
        </div>
    )
}

const TeamPageComponents = () => {
    const [displayAddTeamForm, setDisplayAddTeamForm] = useState(false);
    
    return (
        <TeamPageContext.Provider value={{ setDisplayAddTeamForm }}>
          {displayAddTeamForm ? <AddTeamFormPage /> : <UserProvider>
              <TeamPage>
                <DisplayTeams/>
              </TeamPage>
            </UserProvider>}
        </TeamPageContext.Provider>
    )
}

export default TeamPageComponents
export { TeamPageContext }