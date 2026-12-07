import React from 'react';
import { Sparkles } from 'lucide-react';

interface BlogArticleBodyProps {
  fontClass: string;
}

export const BlogArticleBody: React.FC<BlogArticleBodyProps> = React.memo(({ fontClass }) => {
  return (
    <>
      <article dir="rtl" className={`space-y-8 text-slate-700 dark:text-slate-300 font-sans ${fontClass}`}>
        {/* Intro Section (sec-intro) */}
        <section id="sec-intro" className="space-y-4 pt-2 border-b border-stone-200 dark:border-slate-800/60 pb-8">
          <p className="leading-relaxed text-base sm:text-lg text-slate-800 dark:text-slate-200">
            لم تكن التقنية في يوم من الأيام غاية بحد ذاتها، بل وسيلة ابتكرها الإنسان لتحسين حياته، وتوسيع قدراته، وتقريب المسافات بينه وبين الآخرين. لكن مع تسارع الثورة الرقمية، أصبح الاهتمام منصبًا على سرعة الاتصال، بينما تراجع الاهتمام بجودة العلاقة الإنسانية التي يفترض أن يصنعها هذا الاتصال.
          </p>
          <p className="leading-relaxed font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30 p-4 rounded-xl border border-emerald-200 dark:border-emerald-800/40">
            وتنطلق نظرية اقتصاد الانتباه التبادلي من رؤية حضارية ترى أن المرحلة القادمة لا تحتاج إلى تقنية أكثر تطورًا فحسب، بل إلى تقنية أكثر إنسانية.
          </p>
        </section>

        {/* 1. أولًا (sec-1) */}
        <section id="sec-1" className="space-y-4 border-b border-stone-200 dark:border-slate-800/60 pb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold text-sm">
              1
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">أولًا: إعادة الإنسان إلى مركز التقنية</h2>
          </div>

          <p className="leading-relaxed">
            كل تطور تقني يفقد قيمته إذا أصبح الإنسان مجرد رقم في قاعدة بيانات أو هدفًا للخوارزميات.
          </p>
          <p className="leading-relaxed">
            وترى النظرية أن الإنسان يجب أن يبقى الغاية الأساسية للتقنية، وأن يكون نجاح أي ابتكار مرتبطًا بقدرته على تحسين حياة البشر، وتعزيز كرامتهم، وتوسيع فرصهم، لا بزيادة معدلات الاستهلاك وحدها.
          </p>
        </section>

        {/* 2. ثانيًا (sec-2) */}
        <section id="sec-2" className="space-y-4 border-b border-stone-200 dark:border-slate-800/60 pb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-500/15 border border-amber-200 dark:border-amber-500/30 flex items-center justify-center text-amber-700 dark:text-amber-400 font-bold text-sm">
              2
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">ثانيًا: تحويل الاتصال إلى علاقة إنسانية</h2>
          </div>

          <p className="leading-relaxed">
            لقد نجحت التقنية في ربط مليارات الأشخاص بشبكة واحدة، لكنها لم تنجح دائمًا في بناء شعور حقيقي بالمسؤولية المتبادلة.
          </p>
          <p className="leading-relaxed">
            وتقترح النظرية الانتقال من مجرد الاتصال الرقمي إلى بناء علاقات إنسانية يكون فيها حضور الفرد سببًا في نفع الآخرين، بحيث يصبح التفاعل الرقمي ممارسة تحمل أثرًا اجتماعيًا وإنسانيًا، لا مجرد تبادل للمعلومات.
          </p>
        </section>

        {/* 3. ثالثًا (sec-3) */}
        <section id="sec-3" className="space-y-4 border-b border-stone-200 dark:border-slate-800/60 pb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-teal-50 dark:bg-teal-500/15 border border-teal-200 dark:border-teal-500/30 flex items-center justify-center text-teal-700 dark:text-teal-400 font-bold text-sm">
              3
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">ثالثًا: تحويل الانتباه إلى مسؤولية</h2>
          </div>

          <p className="leading-relaxed">
            في البيئة الرقمية، أصبح الانتباه موردًا اقتصاديًا بالغ القيمة.
          </p>
          <p className="leading-relaxed">
            وتضيف النظرية بعدًا جديدًا لهذا المورد، يتمثل في اعتباره مسؤولية أخلاقية أيضًا. فالإنسان لا يختار فقط ما يشاهده، بل يختار كذلك الجهة التي يمنحها أثر حضوره، ويشارك بذلك في رسم مسار القيمة داخل المجتمع الرقمي.
          </p>
        </section>

        {/* 4. رابعًا (sec-4) */}
        <section id="sec-4" className="space-y-4 border-b border-stone-200 dark:border-slate-800/60 pb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 border border-indigo-200 dark:border-indigo-500/30 flex items-center justify-center text-indigo-700 dark:text-indigo-400 font-bold text-sm">
              4
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">رابعًا: بناء ثقافة المشاركة اليومية</h2>
          </div>

          <p className="leading-relaxed">
            لا تبنى الحضارات بالأفكار وحدها، بل بالسلوك الذي يتحول إلى عادة.
          </p>
          <p className="leading-relaxed">
            وعندما تصبح المشاركة في دعم الآخرين جزءًا من الاستخدام اليومي للتقنية، فإن التعاون الإنساني يتحول من استجابة استثنائية للأزمات إلى ثقافة مستمرة، يشارك فيها الجميع وفق قدرتهم، دون إلزام أو تمييز.
          </p>
        </section>

        {/* 5. خامسًا (sec-5) */}
        <section id="sec-5" className="space-y-4 border-b border-stone-200 dark:border-slate-800/60 pb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-cyan-50 dark:bg-cyan-500/15 border border-cyan-200 dark:border-cyan-500/30 flex items-center justify-center text-cyan-700 dark:text-cyan-400 font-bold text-sm">
              5
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">خامسًا: التقنية كجسر بين المجتمعات</h2>
          </div>

          <p className="leading-relaxed">
            التقنية قادرة على تجاوز المسافات والحدود الثقافية والجغرافية، لكنها تصبح أكثر قيمة عندما تستخدم لبناء جسور التفاهم والتعاون.
          </p>
          <p className="leading-relaxed">
            وترى النظرية أن المنصات الرقمية تستطيع أن تكون مساحة يلتقي فيها البشر حول قيم العمل والإنتاج والتكافل، بما يعزز الشعور بالمسؤولية المشتركة تجاه الإنسان، أينما كان.
          </p>
        </section>

        {/* 6. سادسًا (sec-6) */}
        <section id="sec-6" className="space-y-4 border-b border-stone-200 dark:border-slate-800/60 pb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-50 dark:bg-purple-500/15 border border-purple-200 dark:border-purple-500/30 flex items-center justify-center text-purple-700 dark:text-purple-400 font-bold text-sm">
              6
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">سادسًا: من المنافسة إلى التكامل</h2>
          </div>

          <p className="leading-relaxed">
            الفضاء الرقمي يدفع غالبًا نحو التنافس على الانتباه، بينما تقترح هذه الرؤية أن يصبح الانتباه نفسه وسيلة للتكامل.
          </p>
          <p className="leading-relaxed">
            فنجاح أحد الأفراد لا يعني خسارة الآخر، بل يمكن أن يكون جزءًا من منظومة توسع الفرص، وتدعم الإنتاج، وتخلق أثرًا إيجابيًا يمتد إلى المجتمع بأكمله.
          </p>
        </section>

        {/* 7. سابعًا (sec-7) */}
        <section id="sec-7" className="space-y-4 border-b border-stone-200 dark:border-slate-800/60 pb-8">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 flex items-center justify-center text-rose-700 dark:text-rose-400 font-bold text-sm">
              7
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">سابعًا: الإنسان والكوكب... مسؤولية مشتركة</h2>
          </div>

          <p className="leading-relaxed">
            لا تقتصر المسؤولية الحضارية على الإنسان وحده، بل تمتد إلى البيئة التي يعيش فيها.
          </p>
          <p className="leading-relaxed">
            وعندما يصبح الانتباه موردًا يمكن توجيهه، فإنه يستطيع أيضًا أن يدعم المبادرات التي تحمي البيئة، وتعزز الاستدامة، وتنشر الوعي بالمحافظة على الكوكب، باعتباره البيت المشترك للبشرية.
          </p>
        </section>

        {/* 8. ثامنًا (sec-8) */}
        <section id="sec-8" className="space-y-4 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-50 dark:bg-sky-500/15 border border-sky-200 dark:border-sky-500/30 flex items-center justify-center text-sky-700 dark:text-sky-400 font-bold text-sm">
              8
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">ثامنًا: حضارة يقودها الأثر</h2>
          </div>

          <p className="leading-relaxed">
            تقاس الحضارات بما تتركه من أثر في حياة الإنسان.
          </p>
          <p className="leading-relaxed">
            وتطمح نظرية اقتصاد الانتباه التبادلي إلى الإسهام في بناء مرحلة يصبح فيها الأثر الإنساني معيارًا لنجاح التقنية، ويصبح التقدم الرقمي وسيلة لتعزيز الكرامة، وتوسيع الفرص، وتقوية الروابط بين البشر.
          </p>
          <p className="leading-relaxed font-semibold text-emerald-700 dark:text-emerald-300">
            إن الحضارة الرقمية القادمة لا تحتاج إلى مزيد من الاتصال فحسب، بل إلى مزيد من المعنى، وإلى أن تتحول التقنية من أداة تستهلك انتباه الإنسان إلى أداة تمنحه القدرة على صناعة الخير، وبناء الفرص، وترك أثر إنساني يمتد إلى مجتمعه وكوكبه.
          </p>

          {/* Covenant Document Highlight */}
          <div className="bg-gradient-to-r from-emerald-50 via-[#FAF8F4] to-white dark:from-emerald-950/70 dark:via-slate-900 dark:to-slate-950 border-s-4 border-emerald-500 p-6 sm:p-7 rounded-2xl border border-emerald-200 dark:border-emerald-500/30 space-y-3 my-6 shadow-md shadow-emerald-900/5 dark:shadow-xl">
            <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>الميثاق الحضاري لنظرية اقتصاد الانتباه التبادلي</span>
            </div>
            <p className="text-slate-900 dark:text-white font-bold text-sm sm:text-base leading-relaxed">
              وثيقة تحدد الغاية الحضارية للنظرية: أن يكون معيار نجاح التقنية ليس فقط ما تحققه من نمو اقتصادي، بل أيضًا ما تضيفه من كرامة إنسانية، وتعاون اجتماعي، واستدامة بيئية، وأثر حضاري طويل المدى. هذا يمنح مشروعك بُعدًا يتجاوز المنصة والنموذج الاقتصادي إلى رؤية متكاملة لمستقبل العلاقة بين الإنسان والتقنية.
            </p>
          </div>
        </section>
      </article>

      {/* Footer Summary Box */}
      <div dir="rtl" className="bg-[#FAF8F4] dark:bg-slate-950 p-6 rounded-2xl border border-stone-200 dark:border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 border-b border-stone-200 dark:border-slate-800/80 pb-3">
          <span className="font-bold text-emerald-700 dark:text-emerald-400">خلاصة المدونة الفكرية والحضارية</span>
          <span className="font-semibold text-slate-700 dark:text-slate-300">بقلم: فايز الجبالي</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed font-medium">
          التقنية وسيلة لخدمة الإنسان وحفظ كرامته وتعمير كوكبه عبر تحويل الانتباه الرقمي إلى أثر حضاري مستدام.
        </p>
      </div>
    </>
  );
});

BlogArticleBody.displayName = 'BlogArticleBody';
