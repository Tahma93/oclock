import { DataTypes } from "sequelize";

// Doc Sequelize : https://sequelize.org/docs/v6/#quick-example

// Instance de Sequelize
import sequelize from "./sequelize-client.js";

// ** PHASE DE DESCRIPTION DU MODÈLE (classe ET table dans la BDD) **
// CREATE TABLE
const Tag = sequelize.define(
  "Tag",
  {
    name: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
    },
    color: {
      type: DataTypes.STRING(7),
      allowNull: true,
      defaultValue: "#ffffff",
    },
  },
  { tableName: "tag" },
);

export default Tag;
