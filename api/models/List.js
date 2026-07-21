import { Sequelize, Model, DataTypes } from "sequelize";

// Doc Sequelize : https://sequelize.org/docs/v6/#quick-example

// Instance de Sequelize
import sequelize from "./sequelize-client.js";

// ** PHASE DE DESCRIPTION DU MODÈLE (classe ET table dans la BDD) **
const List = sequelize.define(
  "List",
  {
    title: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    position: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
  },
  { tableName: "list", },
);

export default List;
