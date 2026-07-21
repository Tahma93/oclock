import { Sequelize, Model, DataTypes } from "sequelize";

// Doc Sequelize : https://sequelize.org/docs/v6/#quick-example

// Instance de Sequelize
import sequelize from "./sequelize-client.js";

// ** PHASE DE DESCRIPTION DU MODÈLE (classe ET table dans la BDD) **
const Card = sequelize.define(
  "Card",
  {
    content: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    position: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    color: {
      type: DataTypes.STRING(7),
      allowNull: true,
      defaultValue: "#ffffff",
    },
  },
  { tableName: "card" },
);

export default Card;
