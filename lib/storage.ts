import AsyncStorage from '@react-native-async-storage/async-storage';

export interface VideoProject {
  id: string;
  topic: string;
  style: 'realistic' | 'cartoon' | 'watercolor';
  duration: 30 | 60 | 90;
  customPrompt?: string;
  status: 'draft' | 'processing' | 'completed' | 'failed';
  createdAt: string;
}

export interface GeneratedScript {
  title: string;
  scenes: Array<{
    id: number;
    tamilText: string;
    imagePrompt: string;
    duration: number;
    imagePath?: string;
    audioPath?: string;
  }>;
}

const PROJECTS_KEY = 'video_projects';
const SCRIPTS_KEY = 'video_scripts';

export const storage = {
  // Projects
  async saveProject(project: VideoProject): Promise<void> {
    try {
      const projects = await this.getProjects();
      const updatedProjects = projects.filter(p => p.id !== project.id);
      updatedProjects.push(project);
      await AsyncStorage.setItem(PROJECTS_KEY, JSON.stringify(updatedProjects));
    } catch (error) {
      console.error('Failed to save project:', error);
      throw error;
    }
  },

  async getProject(id: string): Promise<VideoProject | null> {
    try {
      const projects = await this.getProjects();
      return projects.find(p => p.id === id) || null;
    } catch (error) {
      console.error('Failed to get project:', error);
      return null;
    }
  },

  async getProjects(): Promise<VideoProject[]> {
    try {
      const data = await AsyncStorage.getItem(PROJECTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Failed to get projects:', error);
      return [];
    }
  },

  async updateProjectStatus(id: string, status: VideoProject['status']): Promise<void> {
    try {
      const project = await this.getProject(id);
      if (project) {
        project.status = status;
        await this.saveProject(project);
      }
    } catch (error) {
      console.error('Failed to update project status:', error);
      throw error;
    }
  },

  async deleteProject(id: string): Promise<void> {
    try {
      const projects = await this.getProjects();
      const updatedProjects = projects.filter(p => p.id !== id);
      await AsyncStorage.setItem(PROJECTS_KEY, JSON.stringify(updatedProjects));
      
      // Also delete associated script
      await AsyncStorage.removeItem(`${SCRIPTS_KEY}_${id}`);
    } catch (error) {
      console.error('Failed to delete project:', error);
      throw error;
    }
  },

  // Scripts
  async saveScript(projectId: string, script: GeneratedScript): Promise<void> {
    try {
      await AsyncStorage.setItem(`${SCRIPTS_KEY}_${projectId}`, JSON.stringify(script));
    } catch (error) {
      console.error('Failed to save script:', error);
      throw error;
    }
  },

  async getScript(projectId: string): Promise<GeneratedScript | null> {
    try {
      const data = await AsyncStorage.getItem(`${SCRIPTS_KEY}_${projectId}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get script:', error);
      return null;
    }
  }
};
