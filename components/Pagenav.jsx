import Link from "next/link";

const Pagenav = ({ previous = "/", next = "/" }) => {
  return (
    <div className="flex items-center justify-between py-8 text-xs uppercase tracking-[0.4em] text-gray-400">
      <Link href={previous} className="hover:text-white">
        prev
      </Link>
      <Link href="/" className="hover:text-white">
        home
      </Link>
      <Link href={next} className="hover:text-white">
        next
      </Link>
    </div>
  );
};

export default Pagenav;
