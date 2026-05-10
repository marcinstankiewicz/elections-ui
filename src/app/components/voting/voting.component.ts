import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { VoteControllerService } from '../../api/api/voteController.service';
import { VoteRequestDTO } from '../../api/model/voteRequestDTO';

@Component({
  selector: 'app-voting',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
  templateUrl: './voting.component.html',
  styleUrl: './voting.component.css'
})
export class VotingComponent {
  voterId = signal<number | null>(null);
  electionId = signal<number | null>(null);
  optionId = signal<number | null>(null);
  loading = signal(false);
  successMessage = signal('');
  errorMessage = signal('');
  voteCount = signal(0);

  constructor(private voteService: VoteControllerService) {}

  submitVote() {
    const voterId = this.voterId();
    const electionId = this.electionId();
    const optionId = this.optionId();

    if (voterId === null || electionId === null || optionId === null) {
      this.errorMessage.set('Proszę wpisać wszystkie wymagane dane');
      return;
    }

    this.loading.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    const voteRequest: VoteRequestDTO = {
      voterId: voterId,
      electionId: electionId,
      optionId: optionId
    };

    this.voteService.vote(voteRequest).subscribe({
      next: () => {
        this.voteCount.update(current => current + 1);
        this.successMessage.set('Twój głos został oddany pomyślnie! Dziękujemy za udział w głosowaniu.');
        this.voterId.set(null);
        this.electionId.set(null);
        this.optionId.set(null);
        this.loading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Błąd przy oddawaniu głosu: ' + error.message);
        this.loading.set(false);
      }
    });
  }
}
