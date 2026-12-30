# Context

Here is some code I got from a psychological test site (psytoolkit.org). It is open source code for the SART2 test. Do you understand it? Are you able to implement it so that I can execute it initially as a web app on localhost and later via a Vercel-hosted web app?

# Code

## SART 2 implementation for PsyToolkit 3.7.8 and higher

## Copyright G. Stoet, www.psytoolkit.org

## -----------------------------------------------------

bitmaps
mask
mask_green
titlescreen
instruction1
instruction2
instruction_real
mistake_wrong_press
mistake_missed
welldone_training
welldone_experiment
ready1
ready2
ready3

fonts
feedbackfont arial 20 ## first font is the default font in feedback
font1 arial 48 ## this and following font sizes are used in original study as well
font2 arial 72
font3 arial 94
font4 arial 100
font5 arial 120

task sart
keys space

# -- first choose a digit for this trial, take one from the randomly ordered &&mydigits (defined in block)

set $current_digit &&mydigits remove first

# -- in SART, font size varies randomly, we have fonts numbers 2 to 6 from 72 to 120 points

set $random_font random 2 6
set $digit_size expression $random_font - 1 ## for report in save line (so lowest starts with 1)
font $random_font
show text $current_digit

# -- show this digit for 250 ms, and also press a key (but not if 3, see later)

checkkey 1 1150
delay 250
clear 1
show bitmap mask
checkkey end # now wait until key press

# -----------------------------------------------------------------

# now we need to wait the remainder if RT is less than 1150

if STATUS != TIMEOUT
if $current_digit = 3 # responding to 3 is wrong
set $sart_status 0 # wrong, which we code in this experiment as 0
show bitmap mistake_wrong_press
delay 3s # when a mistake is made, trials become longer (3 seconds)
clear screen
delay 500
else
set $sart_status 1 # correct
show bitmap mask_green # make mask green means correct response
set $remainder = 1150 - RT # RT can be up to 1150 (see checkmouse)
delay $remainder
fi
fi
if STATUS = TIMEOUT # no response: this is only correct if the trial was a 3
if $current_digit = 3 # not responding to 3 is correct, so it should be timeout
set $sart_status 1 # correct
else
set $sart_status 0 # incorrectly not responded
show bitmap mistake_missed
delay 3s # when a mistake is made, trials become longer (3 seconds)
clear screen
delay 500
fi
fi

# ----------------------------------------------------------------------------------

# -- for output, we want to know trial type (1=go,0=no-go)

if $current_digit = 3
set $trial_type 0
else
set $trial_type 1
fi
#-----------------------------------------------------------------------------------

# c1 c2 c3 c4 c5 c6 c7

save BLOCKNAME BLOCKNUMBER $trial_type $current_digit $digit_size $sart_status RT

block training
message titlescreen
message instruction1
message instruction2
set &&digitrange range 1 9
set &&mydigits &&digitrange times 2
set &&mydigits shuffle no_repeat
countdown 3000 bitmaps ready3 ready2 ready1
task sart 18
feedback
set &totalGo count ; select c2 == 1 && c3 == 1
set &GoMistakes count ; select c2 == 1 && c3 == 1 && c6 == 0
set &GoMistakesP perc 16 ; select c2 == 1 && c3 == 1 && c6 == 0
set &totalNoGo count ; select c2 == 1 && c3 == 0
set &NoGoMistakes count ; select c2 == 1 && c3 == 0 && c6 == 0
set &NoGoMistakesP perc 2 ; select c2 == 1 && c3 == 0 && c6 == 0
text align left
text -200 -200 "Results in training block:"  
 text -200 -150 &totalGo ; prefix "Number Go trials:"
text -200 -100 &GoMistakes ; prefix "Number Go mistakes:"
text -200 -50 &GoMistakesP ; prefix "Go mistakes:" ; postfix "%"
text -200 0 &totalNoGo ; prefix "Number No Go trials:"
text -200 50 &NoGoMistakes ; prefix "Number No Go mistakes:"
text -200 100 &NoGoMistakesP ; prefix "No Go mistakes:" ; postfix "%"
text -200 150 "Press space bar to continue"
end
message welldone_training

block realtest
message instruction_real
set &&digitrange range 1 9
set &&mydigits &&digitrange times 43
set &&mydigits shuffle no_repeat
countdown 3000 bitmaps ready3 ready2 ready1
task sart 387
feedback
set &totalGo count ; select c2 == 2 && c3 == 1
set &GoMistakes count ; select c2 == 2 && c3 == 1 && c6 == 0
set &GoMistakesP perc 200 ; select c2 == 2 && c3 == 1 && c6 == 0
set &totalNoGo count ; select c2 == 2 && c3 == 0
set &NoGoMistakes count ; select c2 == 2 && c3 == 0 && c6 == 0
set &NoGoMistakesP perc 25 ; select c2 == 2 && c3 == 0 && c6 == 0
text align left
text -200 -200 "Results in second block:"  
 text -200 -150 &totalGo ; prefix "Number Go trials:"
text -200 -100 &GoMistakes ; prefix "Number Go mistakes:"
text -200 -50 &GoMistakesP ; prefix "Go mistakes:" ; postfix "%"
text -200 0 &totalNoGo ; prefix "Number No Go trials:"
text -200 50 &NoGoMistakes ; prefix "Number No Go mistakes:"
text -200 100 &NoGoMistakesP ; prefix "No Go mistakes:" ; postfix "%"
text -200 150 "Press space bar to continue"
end
message welldone_experiment
