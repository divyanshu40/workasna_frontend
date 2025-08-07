import { useState, useEffect, createContext } from "react";

const ProjectContext = createContext();

const ProjectProvider = ({children}) => {
    const [projects, setProjects] = useState(null);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        fetch("https://workasana-backend-sigma.vercel.app/projects", {
            headers: {
                "Authorization": `Bearer ${JSON.parse(localStorage.getItem("token"))}`
            }
        })
        .then(async(response) => {
            let data = await response.json();
            if (! response.ok) {
                throw new Error(data);
            }
            return data;
        })
        .then((responseData) => {
            setProjects(responseData);
            setError(null);
        })
        .catch((error) => {
            console.log('Error: ', error);
            setError(error);
            setProjects(null);
        })
        .finally(() => {
            setLoading(false);
        })
    }, []);

    return (
        <ProjectContext.Provider value={{
            projects,
            setProjects,
            error,
            setError,
            loading,
            setLoading,
            setDisplayProjects
        }}>
            {children}
        </ProjectContext.Provider>
    )
}

export default ProjectProvider;
export {ProjectContext}