import { DataTypes, Model } from "sequelize";
import sequelize from "./sequelize-client.js";

const Role = sequelize.define(
    "Role",
    {
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
        },
    },
    { tableName: "role", },

);

export default Role;