'use client'
import { setAds } from "@/app/store/services/adsSlice";
import { useGetAdsQuery, useGetNormalCategoriesQuery, useGetPopularCategoriesQuery, useLazySearchByCategoryQuery } from "@/app/store/services/api";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { IoClose } from "react-icons/io5";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import PageLoader from "@/app/components/PageLoader";
import Search from "@/app/components/Search";


const AdminHomePage = () => {
  const [showVideo, setShowVideo] = useState(false);
  const [loading, setLoading] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const router = useRouter();
const dispatch = useDispatch()
  const user = useSelector((state: any) => state.user.user);
  const UserRole = user?.role;

  const ads = useSelector((state: any) => state.ads.ads);
  const { data: popularCategories, isLoading:isLoadingPopularCategories, error } = useGetPopularCategoriesQuery([]);
  const { data: categories, isLoading: isLoadingNormalCategories  } = useGetNormalCategoriesQuery(null);
  const { data, isLoading } = useGetAdsQuery(undefined, {
    skip: ads.length > 0,
  });


  useEffect(() => {
    if (data && ads.length === 0) {
      dispatch(setAds(data?.data || []));
    }
  }, [data, dispatch, ads]);

  const [trigger, { data: searchData, isLoading:searchLoading, isError }] = useLazySearchByCategoryQuery()


  const handleSearch = async (category: string) => {
    try {
      const response = await trigger(category);
      if (response.data) {
        router.push(`/listings/search?category=${category}`);
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  useEffect(() => {
    if (showVideo && videoRef.current) {
      videoRef.current.play();
    }
  }, [showVideo]);

  const toggleVideo = () => {
    setShowVideo(!showVideo);
  };

  const handleVideoEnd = () => {
    setShowVideo(false);
  };


  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const currentYear = new Date().getFullYear();
      // const julyFirst = new Date(currentYear, 6, 1);
       const julyFirst = new Date(currentYear, 7, 1);
      
      if (new Date() > julyFirst) {
        julyFirst.setFullYear(currentYear + 1);
      }

      const now = new Date();
      const difference = julyFirst.getTime() - now.getTime();

      setTimeLeft({
        days: Math.max(0, Math.floor(difference / (1000 * 60 * 60 * 24))),
        hours: Math.max(0, Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))),
        minutes: Math.max(0, Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60))),
        seconds: Math.max(0, Math.floor((difference % (1000 * 60)) / 1000))
      });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);

    return () => clearInterval(timer);
  }, []);


  if (isLoadingPopularCategories || isLoadingNormalCategories) return <PageLoader />;  

  return (
   
   <>
   <div className="lg:absolute">
<div className=" text-[#FAFA01] p-4">
         <div className="max-w-4xl mx-auto text-center">
        <h2 className="text-2xl md:text-lg xl:text-2xl font-bold mb-4 flex items-center justify-center">
     
     
     <span>
      <svg
  width="32"
  height="32"
  viewBox="0 0 32 32"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  xmlnsXlink="http://www.w3.org/1999/xlink"
>
  <rect width="32" height="32" fill="url(#pattern0_2030_2334)" />
  <defs>
    <pattern
      id="pattern0_2030_2334"
      patternContentUnits="objectBoundingBox"
      width="1"
      height="1"
    >
      <use
        href="#image0_2030_2334"
        transform="scale(0.03125)"
      />
    </pattern>
    <image
      id="image0_2030_2334"
      width="32"
      height="32"
      preserveAspectRatio="none"
      href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAABR1JREFUWAndll9oW3UUxwMWBg42LTJEQZywh8FwpVvSYn0oSzuoMupQwQlCdTIRBaeCA3UiTIUiWoW9ONH1wSJD3NShfXBShzhxIGHSh/WlgTmYnXZJm5umaWo/8j2//OK9yW2avhoI93d/9/zO95zv+fdLJP4Pv2I69dB6/cj1dtwSOVNIp84U+rp7I5stvEhRkE5lWxCtiQR7kkNBuutkbUOLoD/ZEaRTBH3JkQbrIpLRFxmtc62y4MBTxDor8OLgTooPdGZjBaLY9ia5xUP3EKSTEzGfI1vSX3p8O6syJs8Fvjy8CRNsgY1CX+rN5WO3IiOaGS3KJbN05HaCPV2HI5aFX6RE4IwmTFgGNaPXDBjexMrxDbEsyCnlV/n5u0ynGF4zxKJKlsoIKZZBUhJ3UPuSkazJhRJZ8kE6lakcvc2+i9mG5At779c6KM+9YikXzcWBzlw9G4q9vnN2Mw7A5UI9uGTWCpPHt2c4FJzaAKc3snLiJkpD2yJsFAd35syAK7trLMhIGfvPyM22x8WtrJxUiNZXrgnR6+nj8g644OIYZsPnC3/vhfF2Y6E4sIswuM5JT9Pki7hffbFQDHTm5LkYMJDprggbYsQYuHEAJjtsXQvduS1wrQfG2lh4ZMfayRdnhOisgYiB3NMwsx/O3+HAZJxyQAbceBQLl97H22F2n7EmNsSm9Jd6u+/2nVDrOMyGPR0W7QY03QNzr0D+GZja7QCVI7mDMP+aM0xszQzC7H777huVKkIhExsq3xqQvNSG+3f3KgHDTSUSirObnbcyQv+ZhyGzDeZfh+A4XH0QZvbB/DG3X+0n3gFXKalMDdwvVPvq6WoYSy/daU9Zq78yXRksT4yFi1th7kUovA3BhzD/BgQfwMIYFN6F4keQf/a/cIih8XarItPVn+zwuJGnLx9vrYEpnvX/sTa4uheCESh+AgunoPQNLH4Hi9/CwucwtQuVH9k+uHa/Ja6FolkbljWugSQnxIRlvyif3I6VobJciai/9vKHHZhAy+dh6Rco/1xl4i0onoDrjxm4nPKJGPF6tRfVrJKlVs8qqSs9kBtyyaaYi+7Sl1D+AZZ+g8plqEzC0gXHxl9DtZJVY5Jzq+HF7lfvCBk/FywUYmQqCfkXoPgplM5A+UeoXILlLFSmYOlXyD9n4DqjnFIOyamWS89b5EKSytaMUPytHxyE4sdQ+gIWv3egld+hkoHyTxC8D7mnYPJeOLfFWrG6oZJa5dhSV7SmkU5l5IF5r+ZiYXgCck+6kps7AqWvYeEzlwflCVgch/whl4RqWGJtrM3ascaxJuKaTNQqYniTHbZaV+LJeylUZSjLC+/B9QMw3Q2lr2D+KMy9DIV3nKyfpFbKLQCLen91sioIlaDe1UgMXKH4sx+m73P1LqPmX4Vs2hmY7YXZQVvbIOpLjviwrvoMU+7BRL9mgWtGyQlRaAaIWjEwmrCmZcb+0WetWGt7F1sa09Vh1JR2UR6kUzmNUg+m1qx9f1Brf7XS0NHUU6nqUmJjW0ad3mgGyVBraOqCdZeVBgakuB6sQSiRsPuB7wtSrtrWzLBZ4ZkZTZgDMlqNR+z58axOKKw43WvuhUHEgrwONxZltoySgeF7nwB1vVMoZYjWa4LFCWiGC7hhlFaF5bFqXDL1XspQMayzktE6DqPpnuhUjoTHdP0BsaIcqt/3766zJiekx+eV/9b0KeF6yuMO2D2ievOJ++737EbUSln6A+t5NmMoTs+/NCuglBWM0OAAAAAASUVORK5CYII="
    />
  </defs>
</svg>

     </span>
 Official Launch {new Date(new Date().getFullYear(), 7, 1).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}st
            <span>
      <svg
  width="32"
  height="32"
  viewBox="0 0 32 32"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  xmlnsXlink="http://www.w3.org/1999/xlink"
>
  <rect width="32" height="32" fill="url(#pattern0_2030_2334)" />
  <defs>
    <pattern
      id="pattern0_2030_2334"
      patternContentUnits="objectBoundingBox"
      width="1"
      height="1"
    >
      <use
        href="#image0_2030_2334"
        transform="scale(0.03125)"
      />
    </pattern>
    <image
      id="image0_2030_2334"
      width="32"
      height="32"
      preserveAspectRatio="none"
      href="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACAAAAAgCAYAAABzenr0AAAAAXNSR0IArs4c6QAABR1JREFUWAndll9oW3UUxwMWBg42LTJEQZywh8FwpVvSYn0oSzuoMupQwQlCdTIRBaeCA3UiTIUiWoW9ONH1wSJD3NShfXBShzhxIGHSh/WlgTmYnXZJm5umaWo/8j2//OK9yW2avhoI93d/9/zO95zv+fdLJP4Pv2I69dB6/cj1dtwSOVNIp84U+rp7I5stvEhRkE5lWxCtiQR7kkNBuutkbUOLoD/ZEaRTBH3JkQbrIpLRFxmtc62y4MBTxDor8OLgTooPdGZjBaLY9ia5xUP3EKSTEzGfI1vSX3p8O6syJs8Fvjy8CRNsgY1CX+rN5WO3IiOaGS3KJbN05HaCPV2HI5aFX6RE4IwmTFgGNaPXDBjexMrxDbEsyCnlV/n5u0ynGF4zxKJKlsoIKZZBUhJ3UPuSkazJhRJZ8kE6lakcvc2+i9mG5At779c6KM+9YikXzcWBzlw9G4q9vnN2Mw7A5UI9uGTWCpPHt2c4FJzaAKc3snLiJkpD2yJsFAd35syAK7trLMhIGfvPyM22x8WtrJxUiNZXrgnR6+nj8g644OIYZsPnC3/vhfF2Y6E4sIswuM5JT9Pki7hffbFQDHTm5LkYMJDprggbYsQYuHEAJjtsXQvduS1wrQfG2lh4ZMfayRdnhOisgYiB3NMwsx/O3+HAZJxyQAbceBQLl97H22F2n7EmNsSm9Jd6u+/2nVDrOMyGPR0W7QY03QNzr0D+GZja7QCVI7mDMP+aM0xszQzC7H777huVKkIhExsq3xqQvNSG+3f3KgHDTSUSirObnbcyQv+ZhyGzDeZfh+A4XH0QZvbB/DG3X+0n3gFXKalMDdwvVPvq6WoYSy/daU9Zq78yXRksT4yFi1th7kUovA3BhzD/BgQfwMIYFN6F4keQf/a/cIih8XarItPVn+zwuJGnLx9vrYEpnvX/sTa4uheCESh+AgunoPQNLH4Hi9/CwucwtQuVH9k+uHa/Ja6FolkbljWugSQnxIRlvyif3I6VobJciai/9vKHHZhAy+dh6Rco/1xl4i0onoDrjxm4nPKJGPF6tRfVrJKlVs8qqSs9kBtyyaaYi+7Sl1D+AZZ+g8plqEzC0gXHxl9DtZJVY5Jzq+HF7lfvCBk/FywUYmQqCfkXoPgplM5A+UeoXILlLFSmYOlXyD9n4DqjnFIOyamWS89b5EKSytaMUPytHxyE4sdQ+gIWv3egld+hkoHyTxC8D7mnYPJeOLfFWrG6oZJa5dhSV7SmkU5l5IF5r+ZiYXgCck+6kps7AqWvYeEzlwflCVgch/whl4RqWGJtrM3ascaxJuKaTNQqYniTHbZaV+LJeylUZSjLC+/B9QMw3Q2lr2D+KMy9DIV3nKyfpFbKLQCLen91sioIlaDe1UgMXKH4sx+m73P1LqPmX4Vs2hmY7YXZQVvbIOpLjviwrvoMU+7BRL9mgWtGyQlRaAaIWjEwmrCmZcb+0WetWGt7F1sa09Vh1JR2UR6kUzmNUg+m1qx9f1Brf7XS0NHUU6nqUmJjW0ad3mgGyVBraOqCdZeVBgakuB6sQSiRsPuB7wtSrtrWzLBZ4ZkZTZgDMlqNR+z58axOKKw43WvuhUHEgrwONxZltoySgeF7nwB1vVMoZYjWa4LFCWiGC7hhlFaF5bFqXDL1XspQMayzktE6DqPpnuhUjoTHdP0BsaIcqt/3766zJiekx+eV/9b0KeF6yuMO2D2ievOJ++737EbUSln6A+t5NmMoTs+/NCuglBWM0OAAAAAASUVORK5CYII="
    />
  </defs>
</svg>

     </span>
        </h2>
        
        <div className="flex justify-center space-x-4 md:space-x-8 mb-3">
          <div className="flex flex-col items-center">
            <span className="text-3xl md:text-2xl xl:text-3xl font-bold">{timeLeft.days.toString().padStart(2, '0')}</span>
            <span className="text-sm uppercase">Days</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-3xl md:text-2xl xl:text-3xl font-bold">{timeLeft.hours.toString().padStart(2, '0')}</span>
            <span className="text-sm uppercase">Hrs</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-3xl md:text-2xl xl:text-3xl font-bold">{timeLeft.minutes.toString().padStart(2, '0')}</span>
            <span className="text-sm uppercase">Min</span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-3xl md:text-2xl xl:text-3xl font-bold">{timeLeft.seconds.toString().padStart(2, '0')}</span>
            <span className="text-sm uppercase">Secs</span>
          </div>
        </div>

        <p className="text-lg md:text-sm xl:text-xl">
          You can <span className="font-bold">Post your FREE listings NOW</span>
        </p>
        <p className="text-lg md:text-sm xl:text-xl">
          of items you <span className="font-bold">WANT TO BUY !</span>
        </p>
          <p className="text-lg md:text-sm xl:text-xl">
          WHAT ARE <span className="underline">YOU</span> IN SEARCH OF?
        </p>
      </div>
    </div>

</div>

    <div className="px-4 pt-2 pb-6 md:px-6">
        <div className="flex flex-col md:flex-row">
          {/* <AdSpace ads={adsSpace1} /> */}

          <div className="flex flex-1 items-center flex-col gap-6 md:gap-8">
            {UserRole == "admin" ? (
              <>
                <div className="flex items-center justify-center h-[5rem]">
                  <h1 className="text-[var(--bright-green)]  text-2xl md:text-[30px] font-bold text-center my-3">
                    {" "}
                    Welcome Admin
                  </h1>
                </div>
              </>
            ) : (
              <>

              
                <div className="text-[var(--bright-green)]  text-2xl md:text-[30px] font-bold text-center my-3">
                  FREE to Join & FREE to Use . . .
                </div>

                <div
                  onClick={toggleVideo}
                  className="text-center bg-black border-2 border-[var(--bright-green)] rounded-[50%] px-8 py-2 md:px-[100px] md:py-[6px] cursor-pointer"
                >
                  <div className=" text-[var(--bright-green)] text-lg md:text-xl font-bold">
                    How does it work ?
                  </div>
                  <div className=" text-[var(--bright-green)] text-lg md:text-xl">
                    - watch video -
                  </div>
                </div>

                {showVideo && (
                  <>
                    <div className="relative w-[100%] lg:w-[70%] xl:w-[50%] mb-2">
                      <IoClose
                        className="absolute cursor-pointer top-0 md:right-5 right-0 xl:right-3  text-[2rem]"
                        onClick={handleVideoEnd}
                      />
                    </div>

                    <div className="relative">
                      <video
                        ref={videoRef}
                        controls
                        className="w-auto border-2 border-[var(--bright-green)]"
                        onEnded={handleVideoEnd}
                      >
                        <source
                          src="https://iwiygi-assets.s3.amazonaws.com/iwiygi-assets/I+Want+It+You+Got+It_Video.mp4"
                          type="video/mp4"
                        />
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  </>
                )}

                <hr className="w-full md:w-[600px] bg-white" />

                <Link
                  href="/create-listing"
                  className="text-center bg-black border-2 border-[var(--bright-yellow)] rounded-[50%] px-8 py-3 md:px-[100px] md:py-[10px] cursor-pointer"
                >
                  <div className=" text-[var(--bright-yellow)] text-lg md:text-xl font-bold">
                    - CLICK HERE -
                  </div>
                  <div className=" text-[var(--bright-yellow)] text-lg md:text-xl font-bold">
                    to create listings
                  </div>
                </Link>
              </>
            )}

            <hr className="w-full md:w-[600px] bg-white" />

            <div className="text-center flex flex-col gap-1">
              <div className="text-[var(--bright-green)]  text-2xl md:text-[30px] font-bold">
                Seek / Look / Buy / Sell - in just a few clicks !
              </div>

              <div className=" text-base md:text-lg font-bold ">
                Search
                <span className="underline underline-offset-4 decoration-[var(--bright-green)]">
                  {" "}
                  active{" "}
                </span>
                listings in over 30 Categories
              </div>
            </div>
            {/* <Search categories={categories} /> */}

            <div className="text-center bg-black border-2 border-[var(--bright-green)] rounded-[50%] px-8 py-3 md:px-[100px] md:py-[10px] flex flex-col items-center">
              <div className=" text-lg md:text-xl font-bold">
                Popular Categories
              </div>
              <div className=" text-lg md:text-xl font-bold">
                of Wanted Items
              </div>

              <Image
                src="/images/underline.png"
                alt="underline"
                width={160}
                height={40}
              />
            </div>
          </div>

          {/* <AdSpace ads={adsSpace3} /> */}
        </div>
        <div className="flex flex-col items-center mt-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-y-4 gap-x-4 md:gap-x-6">
              {popularCategories?.data?.length > 0 ? (
                // popularCategories?.data?.map((item: any) => (
                  popularCategories?.data
      .slice() // ✅ Create a copy to avoid mutating original data
      .sort((a: any, b: any) => a.name.localeCompare(b.name)) // ✅ Sort alphabetically
      .map((item: any) => (
                  <button
                    // onClick={() => handleSearch(item.id)}
                    key={item.id}
                    className="border-2 min-h-20 border-[var(--bright-green)] bg-black w-full  md:w-[229px] p-3 flex items-center justify-center text-center font-bold"
                  >
                    {item.name}
                  </button>
                ))
              ) : (
                <div>Categories Not Found</div>
              )}
            </div>
          </div>
     
      </div>


   
   </>
  )
}

export default AdminHomePage