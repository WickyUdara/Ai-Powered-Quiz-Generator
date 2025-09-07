import { createContext, useState, useEffect } from "react";

import { loginUser ,validateUser } from "../services/auth";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const storedUser = localStorage.getItem("user");
        return storedUser ? JSON.parse(storedUser) : null;
    });

    // Save user data to localStorage when user state changes
    useEffect(() => {
        if (user) {
            validateUser(user.token)
                .then((data) => {
                    console.log(data);
                })
                .catch((error) => {
                    console.error(error);
                    localStorage.removeItem("user");
                    setUser(null);
                });
        }
    }, [user]);

    // Login function
    const login = async (email, password) => {
        try {
            const logged_user = await loginUser(email, password);
            console.log(logged_user);
            localStorage.setItem("user", JSON.stringify(logged_user));
            setUser(logged_user);
            return true;
        }
        catch (error) {
            console.error(error);
            localStorage.removeItem("user");
            setUser(null);
            throw error.detail;
        }
        
    };

    // Logout function
    const logout = () => {
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};


