export * from './electionController.service';
import { ElectionControllerService } from './electionController.service';
export * from './voteController.service';
import { VoteControllerService } from './voteController.service';
export * from './voterController.service';
import { VoterControllerService } from './voterController.service';
export const APIS = [ElectionControllerService, VoteControllerService, VoterControllerService];
