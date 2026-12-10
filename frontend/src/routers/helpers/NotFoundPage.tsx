import { Globe } from "@/components/ui/globe";
import { TypingAnimation } from "@/components/ui/typing-animation";

const NotFoundPage = () => {
  return (
    <div className="bg-background h-screen relative flex flex-col  items-center justify-around overflow-hidden">
      <div>
        <p className="bg-linear-to-b from-black to-gray-300/80 bg-clip-text text-center  text-8xl sm:text-[12rem] font-semibold  text-transparent dark:from-white dark:to-slate-900/10">
          404
        </p>
        <TypingAnimation
          className="ml-4 sm:ml-8 bg-linear-to-b from-black to-gray-300/80 bg-clip-text text-center text-3xl sm:text-4xl font-semibold  text-transparent dark:from-white dark:to-slate-900/10"
          words={["Page Not Found", "Return to Page"]}
          typeSpeed={50}
          deleteSpeed={150}
          pauseDelay={2000}
          loop
        />
      </div>
      <div>
        <Globe className="top-[42vh]" />
      </div>
      <div className="pointer-events-none absolute inset-0 h-full bg-[radial-gradient(circle_at_50%_200%,rgba(0,0,0,0.2),rgba(255,255,255,0))]" />
    </div>
  );
};

export default NotFoundPage;

