import { Directive, ElementRef, Input, OnInit, Renderer2, inject } from '@angular/core';

@Directive({
  selector: '[appAnimateOnScroll]',
  standalone: true
})
export class AnimateOnScrollDirective implements OnInit {
  @Input() animation: string = 'fade-in';
  @Input() delay: number = 0;
  @Input() threshold: number = 0.3;

  private el = inject(ElementRef);
  private renderer = inject(Renderer2);

  ngOnInit() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            setTimeout(() => {
              this.renderer.addClass(this.el.nativeElement, `animate-${this.animation}`);
              this.renderer.setStyle(this.el.nativeElement, 'opacity', '1');
            }, this.delay);
            observer.unobserve(this.el.nativeElement);
          }
        });
      },
      { threshold: this.threshold }
    );

    this.renderer.setStyle(this.el.nativeElement, 'opacity', '0');
    observer.observe(this.el.nativeElement);
  }
}