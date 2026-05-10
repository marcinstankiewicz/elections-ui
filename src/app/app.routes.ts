import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { ElectionsComponent } from './components/elections/elections.component';
import { VotersComponent } from './components/voters/voters.component';
import { VotingComponent } from './components/voting/voting.component';

export const routes: Routes = [
  {
    path: '',
    component: DashboardComponent
  },
  {
    path: 'elections',
    component: ElectionsComponent
  },
  {
    path: 'voters',
    component: VotersComponent
  },
  {
    path: 'voting',
    component: VotingComponent
  }
];
