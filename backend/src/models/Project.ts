import { DataTypes, Model, Optional } from 'sequelize';
import sequelize from '../config/database';
import { ProjectStatus } from '../types';

interface ProjectAttributes {
  id: number;
  code: string;
  name: string;
  department_id: number | null;
  pic_user_id: number | null;
  description: string | null;
  start_date: Date | null;
  end_date_planned: Date | null;
  end_date_actual: Date | null;
  status: ProjectStatus;
}

interface ProjectCreationAttributes extends Optional<ProjectAttributes, 'id' | 'department_id' | 'pic_user_id' | 'description' | 'start_date' | 'end_date_planned' | 'end_date_actual' | 'status'> {}

class Project extends Model<ProjectAttributes, ProjectCreationAttributes> implements ProjectAttributes {
  public id!: number;
  public code!: string;
  public name!: string;
  public department_id!: number | null;
  public pic_user_id!: number | null;
  public description!: string | null;
  public start_date!: Date | null;
  public end_date_planned!: Date | null;
  public end_date_actual!: Date | null;
  public status!: ProjectStatus;
  public readonly created_at!: Date;
  public readonly updated_at!: Date;
}

Project.init(
  {
    id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
    code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(200), allowNull: false },
    department_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'departments', key: 'id' } },
    pic_user_id: { type: DataTypes.INTEGER, allowNull: true, references: { model: 'users', key: 'id' } },
    description: { type: DataTypes.TEXT, allowNull: true },
    start_date: { type: DataTypes.DATEONLY, allowNull: true },
    end_date_planned: { type: DataTypes.DATEONLY, allowNull: true },
    end_date_actual: { type: DataTypes.DATEONLY, allowNull: true },
    status: { type: DataTypes.ENUM(...Object.values(ProjectStatus)), allowNull: false, defaultValue: ProjectStatus.ACTIVE },
  },
  { sequelize, tableName: 'projects', timestamps: true, createdAt: 'created_at', updatedAt: 'updated_at' }
);

export default Project;
