import { DataTypes, Model } from "sequelize";
import sequelize from "./sequelize-client.js";

const User = sequelize.define(
    "User",
    {
        username: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },

        password: {
            type: DataTypes.STRING,
            allowNull: false,
            // FIXME ajouter la contrainte unique pour le déploiement
        },
    },
    { tableName: "user", },

);

export default User;